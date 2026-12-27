
from datetime import datetime, timedelta, timezone
import sys
import pytest
from playwright.sync_api import Error as PlaywrightError
from tests import playwright_helpers
from tests.playwright_compat import (
    By,
    Element,
    Keys,
    NoSuchElementException,
    Select,
    StaleElementReferenceException,
    WebDriverWait,
    ec,
)
from tests.playwright_helpers import (
    _select_player_checkbox,
    _wait,
    add_player,
    browser,
    close_player_manager,
    enter_value_with_keypad,
    live_server,
    noughts_click_cell,
    open_player_manager,
    start_cricket_game,
    start_halve_it_game,
    start_hi_low_game,
    start_noughts_game,
    start_noughts_team_game,
    start_single_player_game,
    start_x01_game,
    submit_cricket_score_with_keypad,
    submit_cricket_wickets,
    submit_standard_score_with_keypad,
    wait_for_turn_count,
)


@pytest.mark.parametrize(
    ("message", "expected_exception"),
    [
        ("Executable doesn't exist at /missing/chromium", pytest.skip.Exception),
        ("Browser process crashed", PlaywrightError),
    ],
)
def test_browser_fixture_only_skips_missing_chromium(monkeypatch, message, expected_exception):
    class FailedPlaywright:
        chromium = None

        def __enter__(self):
            self.chromium = self
            return self

        def __exit__(self, *args):
            pass

        def launch(self, **kwargs):
            raise PlaywrightError(message)

    monkeypatch.setattr(playwright_helpers, "sync_playwright", FailedPlaywright)
    with pytest.raises(BaseException) as error:
        next(browser.__wrapped__())
    assert isinstance(error.value, expected_exception)


def test_player_selection_falls_back_when_click_fails(live_server, browser, monkeypatch):
    browser.get(live_server)
    add_player(browser, "Fallback Player")
    attempts = []

    def failed_click(element):
        attempts.append(element)
        raise PlaywrightError("Click intercepted")

    monkeypatch.setattr(Element, "click", failed_click)
    _select_player_checkbox(browser, "Fallback Player")
    assert len(attempts) == 1
    assert browser.find_element(
        By.XPATH,
        "//div[@id='selectable-players']//label[.//span[normalize-space()='Fallback Player']]//input",
    ).is_selected()


def test_start_game_shows_live_view(live_server, browser):
    """Starting a 55 by 5 game switches the UI into the live game view."""
    browser.get(live_server)
    start_single_player_game(browser, "Alice")

    current_player = browser.find_element(By.CSS_SELECTOR, "#active-game-meta .current-player").text.strip()
    assert current_player == "Alice to Throw"
    assert browser.find_element(By.ID, "live-panel").is_displayed()
    assert "275" in browser.find_element(By.ID, "scoreboard").text


def test_halve_it_start_shows_round_target_panel(live_server, browser):
    """Starting Halve It shows current round target and scoring panel context."""
    browser.get(live_server)
    start_halve_it_game(browser, ["Hank"])

    panel = _wait(browser).until(ec.visibility_of_element_located((By.ID, "round-target-turn-panel")))
    assert panel.is_displayed()
    assert browser.find_element(By.ID, "round-target-current").text.strip() == "15"
    assert "Round 1" in browser.find_element(By.ID, "active-game-meta").text


def test_halve_it_disables_team_mode_selection(live_server, browser):
    """Choosing Halve It disables team mode and keeps Singles selected."""
    browser.get(live_server)

    teams_mode = _wait(browser).until(ec.element_to_be_clickable((By.ID, "team-mode-teams")))
    if not teams_mode.is_selected():
        teams_mode.click()

    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-halve-it"))).click()
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "bust-banner"), "Select at least one player."))

    teams_after = browser.find_element(By.ID, "team-mode-teams")
    singles_after = browser.find_element(By.ID, "team-mode-solo")
    assert teams_after.get_attribute("disabled") is not None
    assert singles_after.is_selected()


def test_halve_it_variant_slider_can_start_hardcore(live_server, browser):
    """Halve It slider switches to Hardcore while keeping the shared target turn panel."""
    browser.get(live_server)

    add_player(browser, "Hex")
    checkbox = _wait(browser).until(
        ec.presence_of_element_located(
            (
                By.XPATH,
                "//div[@id='selectable-players']//label[.//span[normalize-space()='Hex']]//input",
            )
        )
    )
    if not checkbox.is_selected():
        checkbox.click()

    slider = _wait(browser).until(ec.presence_of_element_located((By.ID, "halve-it-variant")))
    browser.execute_script(
        """
        const slider = arguments[0];
        slider.value = '1';
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        slider.dispatchEvent(new Event('change', { bubbles: true }));
        """,
        slider,
    )

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "halve-it-variant-label"), "Hardcore"))
    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-halve-it"))).click()

    _wait(browser).until(ec.visibility_of_element_located((By.ID, "live-panel")))
    assert browser.find_element(By.ID, "round-target-turn-panel").is_displayed()
    assert browser.find_element(By.ID, "round-target-current").text.strip()


def test_halve_it_standard_game_can_complete_end_to_end(live_server, browser):
    """A standard Halve It game completes all nine rounds and records its winner."""
    browser.get(live_server)
    start_halve_it_game(browser, ["Halve Winner"])

    for round_number in range(1, 10):
        submit_standard_score_with_keypad(browser, 0)
        if round_number < 9:
            _wait(browser).until(
                ec.text_to_be_present_in_element(

                    (By.ID, "active-game-meta"),
                    f"Round {round_number + 1}",
                )
            )

    winner_overlay = _wait(browser).until(
        ec.visibility_of_element_located((By.ID, "winner-overlay"))
    )
    assert winner_overlay.is_displayed()
    assert browser.find_element(By.ID, "winner-name").text.strip() == "Halve Winner"

    history_text = browser.find_element(By.ID, "history-list").text
    assert "[Halve It]" in history_text
    assert "Halve Winner, " in history_text


def test_halve_it_hardcore_game_can_complete_end_to_end(live_server, browser):
    """A Hardcore Halve It game plays all nine rounds and round 5 is 17 or a 41-99 target."""
    browser.get(live_server)
    add_player(browser, "Hard Winner")
    _select_player_checkbox(browser, "Hard Winner")

    slider = _wait(browser).until(ec.presence_of_element_located((By.ID, "halve-it-variant")))
    browser.execute_script(
        """
        const slider = arguments[0];
        slider.value = '1';
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        slider.dispatchEvent(new Event('change', { bubbles: true }));
        """,
        slider,
    )
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "halve-it-variant-label"), "Hardcore"))
    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-halve-it"))).click()
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "live-panel")))

    for round_number in range(1, 10):
        _wait(browser).until(
            ec.text_to_be_present_in_element((By.ID, "active-game-meta"), f"Round {round_number}")
        )
        if round_number == 5:
            target = browser.find_element(By.ID, "round-target-current").text.strip()
            if target != "17":
                assert target.startswith("Target ")
                assert 41 <= int(target.removeprefix("Target ")) <= 99
        submit_standard_score_with_keypad(browser, 0)

    winner_overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "winner-overlay")))
    assert winner_overlay.is_displayed()
    assert browser.find_element(By.ID, "winner-name").text.strip() == "Hard Winner"


def test_hi_low_custom_setup_starts_game_and_enables_inputs(live_server, browser):
    """Hi/Low start modal supports custom targets and X01-style match format controls."""
    browser.get(live_server)

    add_player(browser, "Luca")
    add_player(browser, "Maya")

    luca_checkbox = _wait(browser).until(
        ec.presence_of_element_located(
            (By.XPATH, "//div[@id='selectable-players']//label[.//span[normalize-space()='Luca']]//input")
        )
    )
    maya_checkbox = _wait(browser).until(
        ec.presence_of_element_located(
            (By.XPATH, "//div[@id='selectable-players']//label[.//span[normalize-space()='Maya']]//input")
        )
    )
    if not luca_checkbox.is_selected():
        luca_checkbox.click()
    if not maya_checkbox.is_selected():
        maya_checkbox.click()

    hi_low_button = browser.find_element(By.ID, "choose-hi-low")
    hi_low_icon = hi_low_button.find_element(By.CSS_SELECTOR, "svg.button-icon")
    assert hi_low_icon.get_attribute("aria-hidden") == "true"
    assert "Hi/Low" in hi_low_button.text
    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-hi-low"))).click()
    popup = _wait(browser).until(ec.visibility_of_element_located((By.ID, "hi-low-start-overlay")))

    custom_inputs = popup.find_element(By.ID, "hi-low-custom-target-inputs")
    assert not custom_inputs.is_displayed()

    assert Select(popup.find_element(By.ID, "hi-low-match-type")).first_selected_option.get_attribute("value") == "best_of"
    assert popup.find_element(By.ID, "hi-low-legs-value").get_attribute("value") == "1"

    low_input = popup.find_element(By.ID, "hi-low-low-input")
    high_input = popup.find_element(By.ID, "hi-low-high-input")
    assert low_input.get_attribute("disabled") is not None
    assert high_input.get_attribute("disabled") is not None

    slider = popup.find_element(By.ID, "hi-low-custom-toggle")
    browser.execute_script(
        """
        const slider = arguments[0];
        slider.value = '1';
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        slider.dispatchEvent(new Event('change', { bubbles: true }));
        """,
        slider,
    )

    _wait(browser).until(lambda d: d.find_element(By.ID, "hi-low-low-input").get_attribute("disabled") is None)
    _wait(browser).until(lambda d: d.find_element(By.ID, "hi-low-high-input").get_attribute("disabled") is None)
    _wait(browser).until(lambda d: d.find_element(By.ID, "hi-low-custom-target-inputs").is_displayed())

    Select(popup.find_element(By.ID, "hi-low-match-type")).select_by_value("first_to")
    legs_input = popup.find_element(By.ID, "hi-low-legs-value")
    browser.execute_script(
        """
        const input = arguments[0];
        input.value = '3';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        """,
        legs_input,
    )
    _wait(browser).until(lambda d: d.find_element(By.ID, "hi-low-legs-value").get_attribute("value") == "3")

    low_input = popup.find_element(By.ID, "hi-low-low-input")
    high_input = popup.find_element(By.ID, "hi-low-high-input")
    low_input.clear()
    low_input.send_keys("20")
    high_input.clear()
    high_input.send_keys("60")

    popup.find_element(By.ID, "hi-low-start-game").click()
    _wait(browser).until(ec.invisibility_of_element_located((By.ID, "hi-low-start-overlay")))
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "live-panel")))

    headers = browser.find_elements(By.CSS_SELECTOR, "#scoreboard-table thead th")
    assert headers[1].text.strip() == "Status"
    assert headers[2].text.strip() == "Legs"
    assert headers[3].text.strip() == "Target"

    match_status = browser.find_element(By.ID, "match-status-summary")
    assert match_status.is_displayed()
    assert "Hi/Low Match:" in match_status.text
    assert "to 3" in match_status.text

    rows = browser.find_elements(By.CSS_SELECTOR, "#scoreboard tr")
    first_row_cells = rows[0].find_elements(By.TAG_NAME, "td")
    assert first_row_cells[2].text.strip() == "0"
    assert first_row_cells[3].text.strip() == "3"

    assert "lower than 20 or higher than 60" in browser.find_element(By.ID, "active-game-meta").text.lower()


def test_killer_setup_starts_singles_game_with_lives_and_target(live_server, browser):
    """Killer starts from its lives dialog and updates the score-to-beat display."""
    browser.get(live_server)

    for player_name in ("Kira", "Lars"):
        add_player(browser, player_name)
        checkbox = _wait(browser).until(
            ec.element_to_be_clickable(
                (By.XPATH, f"//div[@id='selectable-players']//label[.//span[normalize-space()='{player_name}']]//input")
            )
        )
        if not checkbox.is_selected():
            checkbox.click()

    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-killer"))).click()
    popup = _wait(browser).until(ec.visibility_of_element_located((By.ID, "killer-start-overlay")))
    slider = popup.find_element(By.ID, "killer-starting-lives")
    browser.execute_script(
        """
        const slider = arguments[0];
        slider.value = '10';
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        """,
        slider,
    )
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "killer-starting-lives-value"), "10"))

    popup.find_element(By.ID, "killer-start-game").click()
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "live-panel")))
    assert browser.find_element(By.ID, "round-target-current").text.strip() == "26"
    headers = browser.find_elements(By.CSS_SELECTOR, "#scoreboard-table thead th")
    assert [header.text.strip() for header in headers if header.is_displayed()] == ["Player", "Lives", "Target", "Last Score"]
    assert "Kira" in browser.find_element(By.ID, "scoreboard").text
    assert "10" in browser.find_element(By.ID, "scoreboard").text

    submit_standard_score_with_keypad(browser, 60)
    wait_for_turn_count(browser, 1)
    assert browser.find_element(By.ID, "round-target-current").text.strip() == "60"


def test_killer_game_appears_in_history_with_correct_label(live_server, browser):
    """A finished Killer game is recorded in Recent Games labeled as Killer, not 55 by 5."""
    browser.get(live_server)

    for player_name in ("Killer Hist A", "Killer Hist B"):
        add_player(browser, player_name)
        checkbox = _wait(browser).until(
            ec.element_to_be_clickable(
                (By.XPATH, f"//div[@id='selectable-players']//label[.//span[normalize-space()='{player_name}']]//input")
            )
        )
        if not checkbox.is_selected():
            checkbox.click()

    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-killer"))).click()
    popup = _wait(browser).until(ec.visibility_of_element_located((By.ID, "killer-start-overlay")))
    popup.find_element(By.ID, "killer-start-game").click()
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "live-panel")))

    # Killer Hist B misses five times in a row (0 starting lives left) while
    # Killer Hist A keeps beating the reset target, ending the game.
    for _ in range(5):
        _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "active-game-meta"), "Killer Hist A to Throw"))
        submit_standard_score_with_keypad(browser, 27)
        _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "active-game-meta"), "Killer Hist B to Throw"))
        submit_standard_score_with_keypad(browser, 0)

    winner_overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "winner-overlay")))
    assert winner_overlay.is_displayed()
    assert browser.find_element(By.ID, "winner-name").text.strip() == "1st Killer Hist A\n2nd Killer Hist B"

    history_text = browser.find_element(By.ID, "history-list").text
    assert "[Killer]" in history_text
    assert "Killer Hist A, Killer Hist B" in history_text
    assert "[55 by 5]" not in history_text


def test_killer_three_players_show_finishing_order_in_recap_and_summary(live_server, browser):
    """Killer ranks players by elimination order: winner, last eliminated, first eliminated."""
    browser.get(live_server)

    names = ("Order A", "Order B", "Order C")
    for player_name in names:
        add_player(browser, player_name)
        _select_player_checkbox(browser, player_name)

    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-killer"))).click()
    popup = _wait(browser).until(ec.visibility_of_element_located((By.ID, "killer-start-overlay")))
    popup.find_element(By.ID, "killer-start-game").click()
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "live-panel")))

    def throw(player_name, value):
        _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "active-game-meta"), f"{player_name} to Throw"))
        submit_standard_score_with_keypad(browser, value)

    # C loses a life every turn and is eliminated first; B is then eliminated by the last turn.
    for _ in range(5):
        throw("Order A", 27)
        throw("Order B", 28)
        throw("Order C", 0)
    for _ in range(5):
        throw("Order A", 27)
        throw("Order B", 0)

    winner_overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "winner-overlay")))
    assert winner_overlay.is_displayed()
    assert browser.find_element(By.ID, "winner-name").text.strip() == "1st Order A\n2nd Order B\n3rd Order C"
    for place, cls in ((1, "place-1"), (2, "place-2"), (3, "place-3")):
        assert browser.find_elements(By.CSS_SELECTOR, f"#winner-name .{cls}"), f"missing {cls} for place {place}"

    history_text = browser.find_element(By.ID, "history-list").text
    assert "Order A, Order B, Order C" in history_text

    browser.find_element(By.ID, "winner-view-summary").click()
    summary = _wait(browser).until(ec.visibility_of_element_located((By.ID, "game-summary-overlay")))
    rows = summary.find_elements(By.CSS_SELECTOR, "tbody tr")
    assert [row.find_elements(By.TAG_NAME, "td")[0].text.strip() for row in rows] == list(names)


def test_summary_ranks_fourth_and_lower_are_not_podium_colors(live_server, browser):
    browser.get(live_server)

    classes = browser.execute_script("""
        const wrapper = placeNamesElement([
            { name: "Fourth", place: 4 },
            { name: "Fifth", place: 5 },
            { name: "Sixth", place: 6 },
        ]);
        wrapper.id = "rank-test";
        document.body.appendChild(wrapper);
        return Array.from(wrapper.children).map((element) => element.className);
    """)

    assert classes == ["place-other", "place-other", "place-other"]


def test_active_game_hides_select_game_panel_and_change_game_button(live_server, browser):
    """An active game hides the setup game picker and change-game control."""
    browser.get(live_server)
    start_single_player_game(browser, "Owen")

    assert browser.find_elements(By.ID, "change-game") == []
    assert not browser.find_element(By.ID, "game-selection-panel").is_displayed()


@pytest.mark.parametrize("viewport", [(1366, 768), (1024, 768), (390, 844)])
@pytest.mark.parametrize("game_type", ["x01", "55by5"])
def test_scoring_controls_fit_viewport_during_play(live_server, browser, viewport, game_type):
    browser.page.set_viewport_size({"width": viewport[0], "height": viewport[1]})
    browser.get(live_server)
    if game_type == "x01":
        start_x01_game(browser, ["Ava", "Bea"], starting_score="101", legs_value=3)
    else:
        start_single_player_game(browser, "Ava")
    browser.page.evaluate("window.scrollTo(0, 0)")

    def controls_fit():
        return browser.page.evaluate("""() => {
            const input = document.querySelector('#turn-total').getBoundingClientRect();
            const keypad = document.querySelector('#standard-score-keypad').getBoundingClientRect();
            return input.top >= 0 && keypad.bottom <= window.innerHeight;
        }""")

    assert not browser.find_element(By.ID, "admin-panel").is_displayed()
    assert controls_fit()
    for turn_count in range(1, 4):
        submit_standard_score_with_keypad(browser, 60 if turn_count <= 2 else 0)
        wait_for_turn_count(browser, turn_count)
        assert controls_fit()
        assert browser.page.evaluate("window.scrollY") == 0
    if game_type == "x01" and viewport[0] == 390:
        for turn_count in range(4, 12):
            browser.find_element(By.ID, "no-score").click()
            wait_for_turn_count(browser, turn_count)
            assert controls_fit()
    key = browser.page.locator("#standard-score-keypad [data-keypad-value='1']").bounding_box()
    assert key["width"] >= 44 and key["height"] >= 44


@pytest.mark.parametrize("viewport", [(1024, 768), (390, 844)])
def test_large_scoreboard_scrolls_without_pushing_keypad_offscreen(live_server, browser, viewport):
    browser.page.set_viewport_size({"width": viewport[0], "height": viewport[1]})
    browser.get(live_server)
    start_x01_game(
        browser, ["Ava", "Bea", "Cal", "Dee", "Eli", "Fay", "Gus", "Hal", "Ian", "Jay"],
        starting_score="501",
    )
    browser.page.evaluate("window.scrollTo(0, 0)")
    scoreboard = browser.page.locator("#live-panel .scoreboard-scroll")
    assert scoreboard.evaluate("(el) => el.scrollHeight > el.clientHeight")
    assert browser.page.locator("#standard-score-keypad").bounding_box()["y"] + browser.page.locator(
        "#standard-score-keypad"
    ).bounding_box()["height"] <= viewport[1]
    scoreboard.evaluate("(el) => el.scrollTop = el.scrollHeight")
    assert scoreboard.evaluate("(el) => el.scrollTop") > 0


def test_admin_panel_returns_after_quitting_game(live_server, browser):
    browser.get(live_server)
    assert browser.find_element(By.ID, "admin-panel").is_displayed()
    start_single_player_game(browser, "Ava")
    assert not browser.find_element(By.ID, "admin-panel").is_displayed()
    browser.page.evaluate("window.confirm = () => true")
    browser.find_element(By.ID, "quit-game").click()
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "setup-panel")))
    assert browser.find_element(By.ID, "admin-panel").is_displayed()


@pytest.mark.parametrize("viewport", [(1366, 768), (390, 844)])
def test_cricket_active_entry_fits_viewport(live_server, browser, viewport):
    browser.page.set_viewport_size({"width": viewport[0], "height": viewport[1]})
    browser.get(live_server)
    start_cricket_game(browser, "Ava", "Bea")
    browser.page.evaluate("window.scrollTo(0, 0)")

    def visible_in_viewport(selector):
        return browser.page.locator(selector).evaluate(
            "(el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight; }"
        )

    assert visible_in_viewport("#cricket-submit-bowling")
    submit_cricket_wickets(browser, 0)
    _wait(browser).until(lambda d: d.find_element(By.ID, "cricket-batting-total").is_enabled())
    assert visible_in_viewport("#cricket-batting-total")
    assert visible_in_viewport("#cricket-batting-keypad")


def test_cricket_second_innings_entry_fits_phone(live_server, browser):
    browser.page.set_viewport_size({"width": 390, "height": 844})
    browser.get(live_server)
    start_cricket_game(browser, "Ava", "Bea")
    submit_cricket_wickets(browser, 6)
    _wait(browser).until(lambda d: d.find_element(By.ID, "cricket-batting-total").is_enabled())
    submit_cricket_score_with_keypad(browser, 60)
    _wait(browser).until(lambda d: d.find_element(By.ID, "cricket-submit-bowling").is_enabled())
    submit_cricket_wickets(browser, 4)
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "cricket-batting-panel"), "TARGET"))
    submit_cricket_wickets(browser, 0)
    _wait(browser).until(lambda d: d.find_element(By.ID, "cricket-batting-total").is_enabled())
    browser.page.evaluate("window.scrollTo(0, 0)")
    assert browser.page.locator("#cricket-batting-keypad").evaluate(
        "(el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight; }"
    )


def test_small_screen_can_scroll_to_score_controls(live_server, browser):
    browser.page.set_viewport_size({"width": 320, "height": 568})
    browser.get(live_server)
    start_x01_game(browser, ["Ava", "Bea"], starting_score="101", legs_value=3)
    submit_standard_score_with_keypad(browser, 60)
    wait_for_turn_count(browser, 1)
    assert browser.page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")


def test_55_by_5_onscreen_keypad_can_submit_a_score(live_server, browser):
    """The 55 by 5 keypad can enter, edit, and submit a turn total."""
    browser.get(live_server)
    start_single_player_game(browser, "Piper")

    turn_total = browser.find_element(By.ID, "turn-total")
    assert turn_total.get_attribute("readonly") is not None

    keypad = _wait(browser).until(ec.visibility_of_element_located((By.ID, "standard-score-keypad")))
    keypad.find_element(By.CSS_SELECTOR, "[data-keypad-value='7']").click()
    keypad.find_element(By.CSS_SELECTOR, "[data-keypad-value='8']").click()
    keypad.find_element(By.CSS_SELECTOR, "[data-keypad-action='backspace']").click()
    keypad.find_element(By.CSS_SELECTOR, "[data-keypad-value='5']").click()
    keypad.find_element(By.CSS_SELECTOR, "[data-keypad-action='submit']").click()

    wait_for_turn_count(browser, 1)
    assert "15" in browser.find_element(By.ID, "scoreboard").text


def test_standard_keypad_disables_submit_when_score_exceeds_180(live_server, browser):
    """The standard keypad disables submit for totals above the 180 limit."""
    browser.get(live_server)
    start_single_player_game(browser, "Piper")

    submit_button = enter_value_with_keypad(browser, "standard-score-keypad", "turn-total", 181)
    assert submit_button.get_attribute("disabled") is not None

    # Bring value back within limit and verify submission is re-enabled.
    submit_button = enter_value_with_keypad(browser, "standard-score-keypad", "turn-total", 180)
    assert submit_button.get_attribute("disabled") is None

    submit_button.click()
    wait_for_turn_count(browser, 1)


def test_english_cricket_batting_panel_shows_onscreen_keypad(live_server, browser):
    """English Cricket batting uses the read-only on-screen keypad flow."""
    browser.get(live_server)
    start_cricket_game(browser, "Ivy", "Jules")

    batting_panel = _wait(browser).until(ec.visibility_of_element_located((By.ID, "cricket-batting-panel")))
    keypad = batting_panel.find_element(By.CSS_SELECTOR, ".score-keypad")
    batting_input = batting_panel.find_element(By.ID, "cricket-batting-total")

    assert keypad.is_displayed()
    assert keypad.find_element(By.CSS_SELECTOR, "[data-keypad-action='submit']").text.strip() == "Submit Score"
    assert keypad.find_element(By.CSS_SELECTOR, "[data-keypad-action='no-score']").text.strip() == "No Score"
    assert batting_input.get_attribute("readonly") is not None
    assert batting_input.get_attribute("inputmode") == "none"


def test_cricket_batting_keypad_disables_submit_when_score_exceeds_180(live_server, browser):
    """The Cricket batting keypad enforces the same 180 maximum score cap."""
    browser.get(live_server)
    start_cricket_game(browser, "Ivy", "Jules")

    # Cricket opens on a bowling turn; submit one bowling turn so batting becomes active.
    bowling_submit = _wait(browser).until(ec.element_to_be_clickable((By.ID, "cricket-submit-bowling")))
    bowling_submit.click()

    def batting_submit_enabled(driver):
        try:
            button = driver.find_element(By.CSS_SELECTOR, "#cricket-batting-keypad [data-keypad-action='submit']")
            return button.get_attribute("disabled") is None
        except (NoSuchElementException, StaleElementReferenceException):
            return False

    _wait(browser).until(batting_submit_enabled)

    submit_button = enter_value_with_keypad(browser, "cricket-batting-keypad", "cricket-batting-total", 181)
    assert submit_button.get_attribute("disabled") is not None

    submit_button = enter_value_with_keypad(browser, "cricket-batting-keypad", "cricket-batting-total", 180)
    assert submit_button.get_attribute("disabled") is None


def test_noughts_and_crosses_board_allows_marking_x_and_o(live_server, browser):
    """The Noughts board allows players to mark cells with either X or O."""
    browser.get(live_server)
    start_noughts_game(browser, "Nina", "Otis")

    board = _wait(browser).until(ec.visibility_of_element_located((By.ID, "noughts-dashboard")))
    squares = board.find_elements(By.CSS_SELECTOR, "[data-board-index]")
    assert len(squares) == 9
    assert "Bullseye" in squares[4].text

    squares[0].click()
    chooser = _wait(browser).until(ec.visibility_of_element_located((By.ID, "noughts-mark-overlay")))
    chooser.find_element(By.CSS_SELECTOR, "[data-noughts-mark='X']").click()
    _wait(browser).until(lambda d: "X" in d.find_elements(By.CSS_SELECTOR, "[data-board-index]")[0].text)

    squares = board.find_elements(By.CSS_SELECTOR, "[data-board-index]")
    squares[1].click()
    chooser = _wait(browser).until(ec.visibility_of_element_located((By.ID, "noughts-mark-overlay")))
    chooser.find_element(By.CSS_SELECTOR, "[data-noughts-mark='O']").click()

    def _cell_one_has_o(driver):
        try:
            cells = driver.find_elements(By.CSS_SELECTOR, "[data-board-index]")
            return len(cells) > 1 and "O" in cells[1].text
        except StaleElementReferenceException:
            return False

    _wait(browser).until(_cell_one_has_o)


def test_setup_drag_reorder_does_not_duplicate_names(live_server, browser):
    """Dragging a selected player reorders the list without creating duplicate rows."""
    browser.get(live_server)

    for player_name in ("Drag A", "Drag B", "Drag C"):
        add_player(browser, player_name)
        player_checkbox = _wait(browser).until(
            ec.presence_of_element_located(
                (
                    By.XPATH,
                    f"//div[@id='selectable-players']//label[.//span[normalize-space()='{player_name}']]//input",
                )
            )
        )
        if not player_checkbox.is_selected():
            player_checkbox.click()

    _wait(browser).until(lambda d: len(d.find_elements(By.CSS_SELECTOR, "#order-list li")) == 3)
    order_items = browser.find_elements(By.CSS_SELECTOR, "#order-list li")
    source = order_items[0]
    target = order_items[1]

    browser.execute_script(
        """
        const src = arguments[0];
        const tgt = arguments[1];
        const dt = new DataTransfer();

        src.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
        const rect = tgt.getBoundingClientRect();
        tgt.dispatchEvent(new DragEvent('dragover', {
          bubbles: true,
          cancelable: true,
          dataTransfer: dt,
          clientY: rect.top + 1,
        }));
        tgt.dispatchEvent(new DragEvent('drop', {
          bubbles: true,
          cancelable: true,
          dataTransfer: dt,
          clientY: rect.top + 1,
        }));
        src.dispatchEvent(new DragEvent('dragend', { bubbles: true, cancelable: true, dataTransfer: dt }));
        """,
        source,
        target,
    )

    _wait(browser).until(
        lambda d: len(d.find_elements(By.CSS_SELECTOR, "#order-list li .sortable-player-name")) == 3
    )

    names = [
        item.text.strip() for item in browser.find_elements(By.CSS_SELECTOR, "#order-list li .sortable-player-name")
    ]
    assert set(names) == {"Drag A", "Drag B", "Drag C"}
    assert len(names) == len(set(names)) == 3


def test_shuffle_order_button_randomizes_selected_players(live_server, browser):
    """The shuffle control reorders the Selected Players list without losing or duplicating names."""
    browser.get(live_server)

    player_names = ("Shuffle A", "Shuffle B", "Shuffle C", "Shuffle D")
    for player_name in player_names:
        add_player(browser, player_name)
        player_checkbox = _wait(browser).until(
            ec.presence_of_element_located(
                (
                    By.XPATH,
                    f"//div[@id='selectable-players']//label[.//span[normalize-space()='{player_name}']]//input",
                )
            )
        )
        if not player_checkbox.is_selected():
            player_checkbox.click()

    _wait(browser).until(lambda d: len(d.find_elements(By.CSS_SELECTOR, "#order-list li")) == 4)

    def _current_order(driver):
        return [
            item.text.strip()
            for item in driver.find_elements(By.CSS_SELECTOR, "#order-list li .sortable-player-name")
        ]

    original_order = _current_order(browser)
    shuffle_button = browser.find_element(By.ID, "shuffle-order-btn")
    shuffle_icon = shuffle_button.find_element(By.CSS_SELECTOR, "svg.button-icon")
    assert shuffle_icon.get_attribute("aria-hidden") == "true"

    seen_orders = {tuple(original_order)}
    for _ in range(20):
        shuffle_button.click()
        current_order = _current_order(browser)
        assert set(current_order) == set(player_names)
        assert len(current_order) == len(player_names)
        seen_orders.add(tuple(current_order))
        if len(seen_orders) > 1:
            break

    assert len(seen_orders) > 1, "Shuffle button never produced a different player order"

    # The control must remain clickable multiple times in a row without errors.
    for _ in range(3):
        shuffle_button.click()
    _wait(browser).until(lambda d: len(_current_order(d)) == 4)


def test_logout_during_active_game_prompts_for_confirmation(live_server, browser):
    """Logging out mid-game prompts before abandoning the active match."""
    browser.get(live_server)
    start_single_player_game(browser, "Nora")

    browser.find_element(By.CSS_SELECTOR, ".logout-form button[type='submit']").click()
    alert = _wait(browser).until(ec.alert_is_present())

    assert "quit the current game" in alert.text.lower()

    alert.dismiss()
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "live-panel")))
    assert "Nora to Throw" in browser.find_element(By.ID, "active-game-meta").text


def test_help_button_opens_user_manual_in_header(live_server, browser):
    """The header help button opens the manual and supports section navigation."""
    browser.get(live_server)

    help_button = _wait(browser).until(ec.element_to_be_clickable((By.ID, "help-button")))
    help_button.click()

    manual = _wait(browser).until(ec.visibility_of_element_located((By.ID, "help-overlay")))
    assert "User Manual" in manual.text
    assert "Quick Start" in manual.text

    browser.find_element(By.CSS_SELECTOR, "#help-nav [data-help-section='cricket']").click()
    _wait(browser).until(
        lambda d: "active" in d.find_element(By.CSS_SELECTOR, ".help-section[data-help-section='cricket']").get_attribute("class")
    )
    assert "Starting Roles" in browser.find_element(By.CSS_SELECTOR, ".help-section[data-help-section='cricket']").text

    browser.find_element(By.CSS_SELECTOR, "#help-nav [data-help-section='halve-it']").click()
    _wait(browser).until(
        lambda d: "active" in d.find_element(By.CSS_SELECTOR, ".help-section[data-help-section='halve-it']").get_attribute("class")
    )
    halve_it_help = browser.find_element(By.CSS_SELECTOR, ".help-section[data-help-section='halve-it']").text
    assert "9 rounds" in halve_it_help
    assert "score is halved" in halve_it_help

    browser.find_element(By.CSS_SELECTOR, "#help-nav [data-help-section='killer']").click()
    _wait(browser).until(
        lambda d: "active" in d.find_element(By.CSS_SELECTOR, ".help-section[data-help-section='killer']").get_attribute("class")
    )
    killer_help = browser.find_element(By.CSS_SELECTOR, ".help-section[data-help-section='killer']").text
    assert "starting lives" in killer_help.lower()
    assert "singles" in killer_help.lower()


def test_team_assignment_can_be_configured_before_choosing_game(live_server, browser):
    """Team mode exposes team assignment inputs before a game type is selected."""
    browser.get(live_server)

    for player_name in ("Alpha", "Bravo"):
        add_player(browser, player_name)
        player_checkbox = _wait(browser).until(
            ec.presence_of_element_located(
                (
                    By.XPATH,
                    f"//div[@id='selectable-players']//label[.//span[normalize-space()='{player_name}']]//input",
                )
            )
        )
        if not player_checkbox.is_selected():
            player_checkbox.click()

    team_mode = _wait(browser).until(ec.element_to_be_clickable((By.ID, "team-mode-teams")))
    if not team_mode.is_selected():
        team_mode.click()

    _wait(browser).until(ec.visibility_of_element_located((By.ID, "team-assignment")))
    assert browser.find_element(By.ID, "team-a-name").get_attribute("value") == "Team A"
    assert browser.find_element(By.ID, "team-b-name").get_attribute("value") == "Team B"


def test_team_assignment_can_rename_teams(live_server, browser):
    """Custom team names persist through start, quit, and return to setup."""
    browser.get(live_server)

    for player_name in ("Rhea", "Skye"):
        add_player(browser, player_name)
        player_checkbox = _wait(browser).until(
            ec.presence_of_element_located(
                (
                    By.XPATH,
                    f"//div[@id='selectable-players']//label[.//span[normalize-space()='{player_name}']]//input",
                )
            )
        )
        if not player_checkbox.is_selected():
            player_checkbox.click()

    team_mode = _wait(browser).until(ec.element_to_be_clickable((By.ID, "team-mode-teams")))
    if not team_mode.is_selected():
        team_mode.click()

    _wait(browser).until(ec.visibility_of_element_located((By.ID, "team-assignment")))
    team_a_name = browser.find_element(By.ID, "team-a-name")
    team_b_name = browser.find_element(By.ID, "team-b-name")
    team_a_name.clear()
    team_a_name.send_keys("Red Arrows")
    team_b_name.clear()
    team_b_name.send_keys("Blue Rockets")

    browser.find_element(By.ID, "choose-english-cricket").click()
    popup = _wait(browser).until(ec.visibility_of_element_located((By.ID, "cricket-start-overlay")))

    assert "Red Arrows Will" in popup.text

    browser.find_element(By.ID, "cricket-start-game").click()
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "live-panel")))
    browser.execute_script("window.confirm = function () { return true; };")
    browser.find_element(By.ID, "quit-game").click()

    _wait(browser).until(ec.visibility_of_element_located((By.ID, "team-a-name")))
    assert browser.find_element(By.ID, "team-a-name").get_attribute("value") == "Red Arrows"
    assert browser.find_element(By.ID, "team-b-name").get_attribute("value") == "Blue Rockets"


def test_start_without_players_shows_bust_style_error(live_server, browser):
    """Starting 55 by 5 without players shows the visible setup error banner."""
    browser.get(live_server)

    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-55by5"))).click()

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "bust-banner"), "Select at least one player."))
    _wait(browser).until(lambda d: "visible" in d.find_element(By.ID, "bust-banner").get_attribute("class"))
    assert not browser.find_element(By.ID, "live-panel").is_displayed()



def test_non_admin_user_does_not_see_clear_history_button(live_server, browser):
    """Non-admin users keep the clear-history admin control hidden after login."""
    browser.get(live_server)

    _wait(browser).until(ec.visibility_of_element_located((By.ID, "clear-history")))

    browser.find_element(By.ID, "new-username").send_keys("viewer")
    browser.find_element(By.ID, "new-password").send_keys("viewerpass")
    browser.find_element(By.CSS_SELECTOR, "#create-user-form button[type='submit']").click()
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "user-accounts-list"), "viewer"))

    browser.find_element(By.CSS_SELECTOR, ".logout-form button[type='submit']").click()
    _wait(browser).until(ec.visibility_of_element_located((By.CSS_SELECTOR, ".login-form")))

    browser.find_element(By.CSS_SELECTOR, "input[name='username']").send_keys("viewer")
    browser.find_element(By.CSS_SELECTOR, "input[name='password']").send_keys("viewerpass")
    browser.find_element(By.CSS_SELECTOR, ".login-form button[type='submit']").click()

    _wait(browser).until(ec.visibility_of_element_located((By.ID, "setup-panel")))
    clear_history_button = browser.find_element(By.ID, "clear-history")
    assert not clear_history_button.is_displayed()
    assert "hidden" in clear_history_button.get_attribute("class")


def test_current_accounts_rows_start_collapsed_and_expand_on_click(live_server, browser):
    """Admin account rows start collapsed and expand to reveal edit controls."""
    browser.get(live_server)

    browser.find_element(By.ID, "new-username").send_keys("collapseduser")
    browser.find_element(By.ID, "new-password").send_keys("viewerpass")
    browser.find_element(By.CSS_SELECTOR, "#create-user-form button[type='submit']").click()

    account_toggle = _wait(browser).until(
        ec.element_to_be_clickable(
            (
                By.XPATH,
                "//ul[@id='user-accounts-list']/li[.//strong[normalize-space()='collapseduser']]//button[@data-admin-user-toggle]",
            )
        )
    )
    assert account_toggle.get_attribute("aria-expanded") == "false"

    account_item = account_toggle.find_element(By.XPATH, "ancestor::li[1]")
    details = account_item.find_element(By.CSS_SELECTOR, ".admin-user-details")
    assert "hidden" in details.get_attribute("class")

    account_toggle.click()

    def _toggle_expanded(driver):
        try:
            return driver.find_element(
                By.XPATH,
                "//ul[@id='user-accounts-list']/li[.//strong[normalize-space()='collapseduser']]//button[@data-admin-user-toggle]",
            ).get_attribute("aria-expanded") == "true"
        except StaleElementReferenceException:
            return False

    _wait(browser).until(_toggle_expanded)
    account_item = browser.find_element(
        By.XPATH,
        "//ul[@id='user-accounts-list']/li[.//strong[normalize-space()='collapseduser']]",
    )
    details = account_item.find_element(By.CSS_SELECTOR, ".admin-user-details")
    assert "hidden" not in details.get_attribute("class")
    assert details.find_element(By.CSS_SELECTOR, "input[name='password']").is_displayed()
    assert details.find_element(By.CSS_SELECTOR, "button[type='submit']").is_displayed()


def test_admin_can_expand_account_row_and_update_password(live_server, browser):
    """An admin can expand a user row, change its password, and log in with it."""
    browser.get(live_server)

    browser.find_element(By.ID, "new-username").send_keys("passworduser")
    browser.find_element(By.ID, "new-password").send_keys("viewerpass")
    browser.find_element(By.CSS_SELECTOR, "#create-user-form button[type='submit']").click()

    account_toggle = _wait(browser).until(
        ec.element_to_be_clickable(
            (
                By.XPATH,
                "//ul[@id='user-accounts-list']/li[.//strong[normalize-space()='passworduser']]//button[@data-admin-user-toggle]",
            )
        )
    )
    account_toggle.click()

    password_input = _wait(browser).until(
        ec.visibility_of_element_located(
            (
                By.XPATH,
                "//ul[@id='user-accounts-list']/li[.//strong[normalize-space()='passworduser']]//input[@name='password']",
            )
        )
    )
    password_input.send_keys("newviewerpass")
    browser.find_element(
        By.XPATH,
        "//ul[@id='user-accounts-list']/li[.//strong[normalize-space()='passworduser']]//button[@type='submit']",
    ).click()

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "message"), "Password updated."))

    browser.find_element(By.CSS_SELECTOR, ".logout-form button[type='submit']").click()
    _wait(browser).until(ec.visibility_of_element_located((By.CSS_SELECTOR, ".login-form")))

    browser.find_element(By.CSS_SELECTOR, "input[name='username']").send_keys("passworduser")
    browser.find_element(By.CSS_SELECTOR, "input[name='password']").send_keys("newviewerpass")
    browser.find_element(By.CSS_SELECTOR, ".login-form button[type='submit']").click()

    _wait(browser).until(ec.visibility_of_element_located((By.ID, "setup-panel")))
    assert "passworduser" in browser.find_element(By.ID, "current-user").text


def test_admin_created_user_adds_player_and_account_survives_player_delete(live_server, browser):
    """Deleting a same-named player leaves the separately created user account intact."""
    browser.get(live_server)

    browser.find_element(By.ID, "new-username").send_keys("pairedviewer")
    browser.find_element(By.ID, "new-password").send_keys("viewerpass")
    browser.find_element(By.CSS_SELECTOR, "#create-user-form button[type='submit']").click()

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "user-accounts-list"), "pairedviewer"))
    open_player_manager(browser)
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "players-list"), "pairedviewer"))

    delete_button = _wait(browser).until(
        ec.element_to_be_clickable(
            (
                By.XPATH,
                "//ul[@id='players-list']/li[.//button[@data-stats-id and normalize-space()='pairedviewer']]//button[@data-delete-id]",
            )
        )
    )
    delete_button.click()

    _wait(browser).until_not(ec.text_to_be_present_in_element((By.ID, "players-list"), "pairedviewer"))
    close_player_manager(browser)
    assert "pairedviewer" in browser.find_element(By.ID, "user-accounts-list").text

    browser.find_element(By.CSS_SELECTOR, ".logout-form button[type='submit']").click()
    _wait(browser).until(ec.visibility_of_element_located((By.CSS_SELECTOR, ".login-form")))

    browser.find_element(By.CSS_SELECTOR, "input[name='username']").send_keys("pairedviewer")
    browser.find_element(By.CSS_SELECTOR, "input[name='password']").send_keys("viewerpass")
    browser.find_element(By.CSS_SELECTOR, ".login-form button[type='submit']").click()

    _wait(browser).until(ec.visibility_of_element_located((By.ID, "setup-panel")))
    clear_history_button = browser.find_element(By.ID, "clear-history")
    assert not clear_history_button.is_displayed()


def test_non_admin_does_not_see_player_delete_button(live_server, browser):
    """Non-admin users cannot see player deletion controls in the player manager."""
    browser.get(live_server)

    browser.find_element(By.ID, "new-username").send_keys("nodeleteuser")
    browser.find_element(By.ID, "new-password").send_keys("viewerpass")
    browser.find_element(By.CSS_SELECTOR, "#create-user-form button[type='submit']").click()

    browser.find_element(By.CSS_SELECTOR, ".logout-form button[type='submit']").click()
    _wait(browser).until(ec.visibility_of_element_located((By.CSS_SELECTOR, ".login-form")))

    browser.find_element(By.CSS_SELECTOR, "input[name='username']").send_keys("nodeleteuser")
    browser.find_element(By.CSS_SELECTOR, "input[name='password']").send_keys("viewerpass")
    browser.find_element(By.CSS_SELECTOR, ".login-form button[type='submit']").click()

    _wait(browser).until(ec.visibility_of_element_located((By.ID, "setup-panel")))
    open_player_manager(browser)
    assert browser.find_elements(By.CSS_SELECTOR, "#players-list [data-delete-id]") == []
    close_player_manager(browser)


def test_busy_badge_updates_while_setup_screen_stays_open(live_server, browser):
    """The setup player list refreshes busy badges while the screen stays open."""
    browser.get(live_server)
    add_player(browser, "Dynamic Busy")

    dynamic_checkbox = _wait(browser).until(
        ec.presence_of_element_located(
            (
                By.XPATH,
                "//div[@id='selectable-players']//label[.//span[normalize-space()='Dynamic Busy']]//input",
            )
        )
    )
    assert dynamic_checkbox.get_attribute("disabled") is None

    app_module = sys.modules["app"]
    client = app_module.app.test_client()
    players = client.get("/api/players")
    dynamic_player_id = next(
        player["id"]
        for player in players.get_json()
        if player["name"] == "Dynamic Busy"
    )

    started = client.post("/api/games", json={"ordered_player_ids": [dynamic_player_id]})
    assert started.status_code == 201
    game_id = started.get_json()["game"]["id"]

    disabled_checkbox = _wait(browser, timeout=10).until(
        ec.presence_of_element_located(
            (
                By.XPATH,
                "//div[@id='selectable-players']//label[contains(@class, 'chip-busy')][.//span[normalize-space()='Dynamic Busy']]//input[@disabled]",
            )
        )
    )
    assert disabled_checkbox.get_attribute("disabled") is not None
    assert browser.find_element(
        By.XPATH,
        "//div[@id='selectable-players']//label[.//span[normalize-space()='Dynamic Busy']]//span[contains(@class, 'chip-busy-sticker') and normalize-space()='Busy']",
    ).is_displayed()

    ended = client.delete(f"/api/games/{game_id}")
    assert ended.status_code == 200

    def _dynamic_player_enabled(driver):
        try:
            return driver.find_element(
                By.XPATH,
                "//div[@id='selectable-players']//label[.//span[normalize-space()='Dynamic Busy']]//input",
            ).get_attribute("disabled") is None
        except (NoSuchElementException, StaleElementReferenceException):
            return False

    _wait(browser, timeout=10).until(_dynamic_player_enabled)
    assert not browser.find_elements(
        By.XPATH,
        "//div[@id='selectable-players']//label[.//span[normalize-space()='Dynamic Busy']]//span[contains(@class, 'chip-busy-sticker') and normalize-space()='Busy']",
    )


def test_player_selection_panel_supports_search(live_server, browser):
    """The setup player selection panel refreshes correctly after players are added."""
    browser.get(live_server)

    for name in ("Charlie", "Alpha", "Bravo"):
        add_player(browser, name)

    _wait(browser).until(
        lambda d: len(d.find_elements(By.CSS_SELECTOR, "#selectable-players label > span:first-of-type")) == 3
    )


def test_stats_of_the_day_popup_shows_daily_stats_and_closes(live_server, browser):
    """SOTD opens from player selection and handles empty and populated days."""
    browser.get(live_server)

    sotd_button = _wait(browser).until(ec.element_to_be_clickable((By.ID, "potd-open")))
    assert sotd_button.text.strip() == "SOTD"
    sotd_button.click()
    overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "potd-overlay")))
    assert overlay.is_displayed()
    assert browser.find_element(By.ID, "potd-title").text.strip() == "Stats Of The Day"
    assert browser.find_element(By.ID, "potd-date").text.strip()
    assert "No completed games today yet." in browser.find_element(By.ID, "potd-content").text

    browser.find_element(By.ID, "potd-close").click()
    _wait(browser).until(ec.invisibility_of_element_located((By.ID, "potd-overlay")))

    start_single_player_game(browser, "Daily Winner")
    for score in (75, 75, 75, 50):
        submit_standard_score_with_keypad(browser, score)
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "winner-overlay")))
    browser.find_element(By.ID, "winner-continue").click()
    _wait(browser).until(ec.invisibility_of_element_located((By.ID, "winner-overlay")))

    browser.find_element(By.ID, "potd-open").click()
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "potd-overlay")))
    rows = _wait(browser).until(
        lambda driver: driver.find_elements(By.CSS_SELECTOR, "#potd-content .potd-table tbody tr")
    )
    assert len(rows) == 1
    assert rows[0].find_elements(By.TAG_NAME, "td")[1].text == "Daily Winner 👑"
    crown = rows[0].find_element(By.CSS_SELECTOR, ".potd-badge")
    assert crown.get_attribute("aria-label") == "Stats Of The Day leader"
    assert [cell.text for cell in rows[0].find_elements(By.TAG_NAME, "td")] == [
        "1", "Daily Winner 👑", "1", "1", "100.0%"
    ]
    assert browser.find_element(By.CSS_SELECTOR, ".potd-records").text.find("75") >= 0
    assert "50" in browser.find_element(By.CSS_SELECTOR, ".potd-records").text
    assert "No record yet" in browser.find_element(By.CSS_SELECTOR, ".potd-records").text


def test_stats_of_the_day_browses_the_last_30_days(live_server, browser):
    app_module = sys.modules["app"]
    today = datetime.now(timezone.utc)
    with app_module.app.app_context():
        for name, when in (("Today Player", today), ("Yesterday Player", today - timedelta(days=1))):
            player = app_module.Player(name=name)
            app_module.db.session.add(player)
            app_module.db.session.flush()
            game = app_module.Game(
                status="finished", game_type="55by5", winner_player_id=player.id,
                started_at=when, finished_at=when,
            )
            app_module.db.session.add(game)
            app_module.db.session.flush()
            app_module.db.session.add(
                app_module.GamePlayerOrder(game_id=game.id, player_id=player.id, position=0)
            )
        app_module.db.session.commit()

    browser.page.set_viewport_size({"width": 390, "height": 844})
    browser.get(live_server)
    browser.find_element(By.ID, "potd-open").click()
    page = browser.page
    content = page.locator("#potd-content")
    content.get_by_text("Today Player", exact=False).wait_for()
    newer = page.locator("#potd-newer")
    older = page.locator("#potd-older")
    assert newer.is_hidden()
    assert older.is_visible()

    older.click()
    content.get_by_text("Yesterday Player", exact=False).wait_for()
    assert newer.is_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    assert "Today Player" not in page.locator("#potd-content").inner_text()
    newer.click()
    content.get_by_text("Today Player", exact=False).wait_for()
    assert newer.is_hidden()
    older.click()
    content.get_by_text("Yesterday Player", exact=False).wait_for()
    older.click()
    page.get_by_text("No completed games on this day.").wait_for()
    for _ in range(27):
        older.click()
    _wait(browser).until(lambda _: older.is_hidden())
    assert newer.is_visible()
    expected_date = (today - timedelta(days=29)).date().isoformat()
    assert page.locator("#potd-date").inner_text() == page.evaluate(
        """date => new Date(`${date}T00:00:00Z`).toLocaleDateString(undefined, {
            year: "numeric", month: "long", day: "numeric", timeZone: "UTC"
        })""",
        expected_date,
    )

    newer.click()
    _wait(browser).until(lambda _: older.is_visible())
    browser.find_element(By.ID, "potd-close").click()
    browser.find_element(By.ID, "potd-open").click()
    content.get_by_text("Today Player", exact=False).wait_for()
    assert newer.is_hidden()


def test_stats_of_the_day_navigation_shows_fetch_errors_and_allows_retry(live_server, browser):
    browser.get(live_server)
    page = browser.page
    page.locator("#potd-open").click()
    page.get_by_text("No completed games today yet.").wait_for()
    today_label = page.locator("#potd-date").inner_text()
    page.route("**/api/games/potd?date=*", lambda route: route.fulfill(
        status=500, json={"error": "Unable to load daily statistics."}
    ))
    page.locator("#potd-older").click()
    page.get_by_text("Unable to load daily statistics.").wait_for()
    assert page.locator("#potd-date").inner_text() == today_label
    assert page.locator("#potd-newer").is_hidden()
    page.unroute("**/api/games/potd?date=*")
    page.locator("#potd-older").click()
    page.get_by_text("No completed games on this day.").wait_for()
    assert page.locator("#potd-newer").is_visible()


@pytest.mark.parametrize("viewport", [(1366, 768), (390, 844), (320, 568), (320, 400), (568, 320)])
def test_player_manager_can_scroll_through_long_list(live_server, browser, viewport):
    app_module = sys.modules["app"]
    with app_module.app.app_context():
        app_module.db.session.add_all([app_module.Player(name=f"Player {index:02d}") for index in range(25)])
        app_module.db.session.commit()
    browser.page.set_viewport_size({"width": viewport[0], "height": viewport[1]})
    browser.get(live_server)
    open_player_manager(browser)
    page = browser.page
    players = page.locator("#players-list")
    _wait(browser).until(lambda _: players.locator("li").count() == 25)
    assert players.evaluate("(el) => el.scrollHeight > el.clientHeight")
    layout_bounds = players.evaluate("""el => {
        const list = el.getBoundingClientRect();
        const card = el.closest('.player-manager-modal-card').getBoundingClientRect();
        const area = el.closest('.player-manager-list-area').getBoundingClientRect();
        return {top: list.top, bottom: list.bottom, cardTop: card.top, cardBottom: card.bottom,
                areaTop: area.top, areaBottom: area.bottom, viewport: innerHeight,
                children: Array.from(el.closest('.player-manager-card').children, child => child.getBoundingClientRect().height)};
    }""")
    assert layout_bounds["top"] >= layout_bounds["cardTop"] and layout_bounds["bottom"] <= min(
        layout_bounds["cardBottom"], layout_bounds["viewport"]
    ), str(layout_bounds)
    up = page.get_by_role("button", name="Scroll players up")
    down = page.get_by_role("button", name="Scroll players down")
    assert up.is_disabled() and down.is_enabled()
    for button in (up, down):
        bounds = button.bounding_box()
        assert bounds["width"] >= 44 and bounds["height"] >= 44
        assert 0 <= bounds["y"] and bounds["y"] + bounds["height"] <= viewport[1]
    down.click()
    _wait(browser).until(lambda _: players.evaluate("(el) => el.scrollTop > 0"))
    assert up.is_enabled()
    up.click()
    _wait(browser).until(lambda _: players.evaluate("(el) => el.scrollTop === 0"))
    if viewport == (390, 844):
        clicks = 0
        while down.is_enabled() and clicks < 30:
            down.click()
            clicks += 1
        assert down.is_disabled()
        assert players.evaluate("(el) => el.scrollTop + el.clientHeight >= el.scrollHeight - 1")
        while up.is_enabled() and clicks < 60:
            up.click()
            clicks += 1
        assert up.is_disabled()
        assert players.evaluate("(el) => el.scrollTop === 0")
    if viewport == (390, 844):
        bounds = players.bounding_box()
        cdp = page.context.new_cdp_session(page)
        cdp.send("Emulation.setTouchEmulationEnabled", {"enabled": True})
        cdp.send("Input.synthesizeScrollGesture", {
            "x": bounds["x"] + bounds["width"] / 2,
            "y": bounds["y"] + bounds["height"] / 2,
            "yDistance": -150,
            "gestureSourceType": "touch",
            "speed": 800,
        })
        _wait(browser).until(lambda _: players.evaluate("(el) => el.scrollTop > 0"))
        players.evaluate("(el) => el.scrollTop = 0")
        cdp.detach()
    players.hover()
    page.mouse.wheel(0, 10000)
    _wait(browser).until(
        lambda _: players.evaluate("(el) => el.scrollTop + el.clientHeight >= el.scrollHeight - 1")
    )
    _wait(browser).until(lambda _: down.is_disabled())
    last_bounds = players.locator("li").last.evaluate("""el => {
        const item = el.getBoundingClientRect();
        const list = el.closest('#players-list').getBoundingClientRect();
        return {item: item.bottom, list: list.bottom, viewport: innerHeight};
    }""")
    assert last_bounds["item"] <= last_bounds["list"] + 1 and last_bounds["item"] <= last_bounds["viewport"], last_bounds
    players.focus()
    page.keyboard.press("Home")
    _wait(browser).until(lambda _: players.evaluate("(el) => el.scrollTop === 0"))
    page.keyboard.press("End")
    _wait(browser).until(
        lambda _: players.evaluate("(el) => el.scrollTop + el.clientHeight >= el.scrollHeight - 1")
    )
    players.get_by_role("button", name="Show stats for Player 24").click()
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "player-stats-title"), "Player 24"))
    page.locator("[data-close-player-stats]").click()
    page.locator("#player-manager-search").fill("Player 24")
    _wait(browser).until(lambda _: players.locator("li").count() == 1)
    assert up.is_disabled() and down.is_disabled()
    page.locator("#player-manager-search").fill("")
    _wait(browser).until(lambda _: players.locator("li").count() == 25)
    assert down.is_enabled()


def test_player_manager_supports_search_and_stats_overlay_stacks_above(live_server, browser):
    """Player manager search filters names and keeps stats overlay above the modal."""
    browser.get(live_server)

    for name in ("Charlie", "Alpha", "Bravo"):
        add_player(browser, name)

    open_player_manager(browser)

    manager_search = _wait(browser).until(ec.presence_of_element_located((By.ID, "player-manager-search")))
    manager_search.clear()
    manager_search.send_keys("br")

    _wait(browser).until(
        lambda d: [
            element.text for element in d.find_elements(By.CSS_SELECTOR, "#players-list .player-name-btn")
        ] == ["Bravo"]
    )

    browser.find_element(By.CSS_SELECTOR, "#players-list .player-name-btn").click()

    _wait(browser).until(ec.visibility_of_element_located((By.ID, "player-stats-overlay")))
    assert browser.find_element(By.ID, "player-stats-title").text.strip() == "Bravo's Stats"
    stats_card = browser.find_element(By.CSS_SELECTOR, ".player-stats-modal-card")
    stats_card_width, stats_card_background = browser.execute_script(
        """
        const card = arguments[0];
        return [card.getBoundingClientRect().width, getComputedStyle(card).backgroundColor];
        """,
        stats_card,
    )
    assert stats_card_width > 600
    assert stats_card_background == "rgb(19, 21, 26)"

    _wait(browser).until(
        lambda d: len(d.find_elements(By.CSS_SELECTOR, "#player-stats-panel .player-stat-tile span")) == 5
    )
    stat_labels = [
        label.text.strip()
        for label in browser.find_elements(By.CSS_SELECTOR, "#player-stats-panel .player-stat-tile span")
    ]
    assert stat_labels == ["P", "W", "L", "D", "%"]
    first_stat_tile = browser.find_element(By.CSS_SELECTOR, "#player-stats-panel .player-stat-tile")
    assert first_stat_tile.find_element(By.XPATH, "./span").text.strip() == "P"
    assert first_stat_tile.find_element(By.XPATH, "./strong").text.strip() == "0"

    stats_z_index, manager_z_index = browser.execute_script(
        """
        const stats = window.getComputedStyle(document.getElementById('player-stats-overlay')).zIndex;
        const manager = window.getComputedStyle(document.getElementById('player-manager-overlay')).zIndex;
        return [Number(stats), Number(manager)];
        """
    )
    assert stats_z_index > manager_z_index

    search_input = browser.find_element(By.ID, "player-selection-search")
    search_input.clear()
    search_input.send_keys("br")

    _wait(browser).until(
        lambda d: [
            element.text for element in d.find_elements(By.CSS_SELECTOR, "#selectable-players label > span:first-of-type")
        ] == ["Bravo"]
    )

    search_input.send_keys(Keys.COMMAND, "a")
    search_input.send_keys(Keys.DELETE)
    _wait(browser).until(
        lambda d: len(d.find_elements(By.CSS_SELECTOR, "#selectable-players label > span:first-of-type")) == 3
    )


def test_55_by_5_individual_game_can_complete_end_to_end(live_server, browser):
    """A solo 55 by 5 game can finish cleanly and return to setup state."""
    browser.get(live_server)
    start_single_player_game(browser, "Finn")

    turn_values = (75, 75, 75, 50)
    for turn_number, value in enumerate(turn_values, start=1):
        submit_standard_score_with_keypad(browser, value)
        if turn_number < len(turn_values):
            wait_for_turn_count(browser, turn_number)

    winner_overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "winner-overlay")))
    assert winner_overlay.is_displayed()
    assert browser.find_element(By.ID, "winner-name").text.strip() == "Finn"
    assert "Finn, " in browser.find_element(By.ID, "history-list").text

    assert not browser.find_element(By.ID, "game-summary-overlay").is_displayed()

    history_button = browser.find_element(By.CSS_SELECTOR, "#history-list [data-history-game-id]")
    browser.find_element(By.ID, "winner-continue").click()
    _wait(browser).until(lambda d: not d.find_element(By.ID, "winner-overlay").is_displayed())
    _wait(browser).until(ec.staleness_of(history_button))

    browser.find_element(By.CSS_SELECTOR, "#history-list [data-history-game-id]").click()
    summary_overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "game-summary-overlay")))
    assert "Winner:" not in summary_overlay.text
    summary_scoreboard_rows = browser.find_elements(By.CSS_SELECTOR, "#game-summary-body table tbody tr")
    assert len(summary_scoreboard_rows) == 1
    assert "55" in summary_scoreboard_rows[0].text
    assert "place-1" in summary_scoreboard_rows[0].get_attribute("class")
    browser.find_element(By.ID, "game-summary-close").click()
    _wait(browser).until(lambda d: not d.find_element(By.ID, "game-summary-overlay").is_displayed())
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "hero-title"), "Set Up Your Darts Game"))
    assert "Pick your players" in browser.find_element(By.ID, "hero-subtitle").text
    assert browser.find_element(By.ID, "selected-game-label").text.strip() == ""
    assert browser.find_element(By.ID, "message").text.strip() == ""
    finn_checkbox = browser.find_element(
        By.XPATH,
        "//div[@id='selectable-players']//label[.//span[normalize-space()='Finn']]//input",
    )
    assert finn_checkbox.is_selected()
    selected_names = [
        item.text.strip() for item in browser.find_elements(By.CSS_SELECTOR, "#order-list li .sortable-player-name")
    ]
    assert selected_names == ["Finn"]


def test_55_by_5_three_places_game_shows_podium_end_to_end(live_server, browser):
    """Three or more players can play to 1st/2nd/3rd, shown in order and place colours."""
    browser.get(live_server)
    names = ("Place Ann", "Place Ben", "Place Cat")
    for player_name in names:
        add_player(browser, player_name)
        _select_player_checkbox(browser, player_name)

    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-55by5"))).click()
    popup = _wait(browser).until(ec.visibility_of_element_located((By.ID, "places-start-overlay")))
    browser.execute_script(
        """
        const slider = arguments[0];
        slider.value = '1';
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        """,
        popup.find_element(By.ID, "places-slider"),
    )
    popup.find_element(By.ID, "places-start-game").click()
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "live-panel")))

    # Ben finishes 1st, Ann 2nd, Cat is left in 3rd.
    for value in (0, 180, 0, 0, 95, 0, 180, 0, 95):
        submit_standard_score_with_keypad(browser, value)

    _wait(browser).until(ec.visibility_of_element_located((By.ID, "winner-overlay")))
    lines = [line.text.strip() for line in browser.find_elements(By.CSS_SELECTOR, "#winner-name > div")]
    assert lines == ["1st Place Ben", "2nd Place Ann", "3rd Place Cat"]

    _wait(browser).until(ec.element_to_be_clickable((By.ID, "winner-view-summary"))).click()
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "game-summary-overlay")))
    rows = browser.find_elements(By.CSS_SELECTOR, "#game-summary-body table tbody tr")
    assert [row.find_element(By.TAG_NAME, "td").text for row in rows] == ["Place Ben", "Place Ann", "Place Cat"]
    assert [row.find_element(By.TAG_NAME, "td").get_attribute("class") for row in rows] == ["place-1", "place-2", "place-3"]
    browser.find_element(By.ID, "game-summary-close").click()
    browser.find_element(By.ID, "winner-continue").click()

    history_text = _wait(browser).until(
        lambda d: d.find_element(By.CSS_SELECTOR, "#history-list .history-game-button").text
    )
    assert "Place Ben, Place Ann, Place Cat" in history_text


def test_55_by_5_two_players_skip_places_popup(live_server, browser):
    browser.get(live_server)
    for player_name in ("Duo One", "Duo Two"):
        add_player(browser, player_name)
        _select_player_checkbox(browser, player_name)

    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-55by5"))).click()
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "live-panel")))
    assert not browser.find_element(By.ID, "places-start-overlay").is_displayed()


def test_winner_overlay_view_summary_shows_final_standings(live_server, browser):
    """The winner popup offers a final score summary listing standings for the finished game."""
    browser.get(live_server)
    for player_name in ("Summary Finn", "Summary Winner"):
        add_player(browser, player_name)
        player_checkbox = _wait(browser).until(
            ec.element_to_be_clickable(
                (
                    By.XPATH,
                    f"//div[@id='selectable-players']//label[.//span[normalize-space()='{player_name}']]//input",
                )
            )
        )
        if not player_checkbox.is_selected():
            player_checkbox.click()

    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-55by5"))).click()
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "live-panel")))

    turn_values = (0, 100, 0, 100, 0, 75)
    for value in turn_values:
        submit_standard_score_with_keypad(browser, value)

    _wait(browser).until(ec.visibility_of_element_located((By.ID, "winner-overlay")))
    assert browser.find_element(By.ID, "winner-name").text.strip() == "Summary Winner"

    summary_button = _wait(browser).until(ec.element_to_be_clickable((By.ID, "winner-view-summary")))
    summary_button.click()

    summary_overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "game-summary-overlay")))
    assert summary_overlay.is_displayed()
    assert "Winner:" not in summary_overlay.text
    summary_scoreboard_rows = browser.find_elements(By.CSS_SELECTOR, "#game-summary-body table tbody tr")
    assert len(summary_scoreboard_rows) == 2
    assert "Summary Winner" in summary_scoreboard_rows[0].text
    assert "55" in summary_scoreboard_rows[0].text
    assert "Summary Finn" in summary_scoreboard_rows[1].text
    assert [row.get_attribute("class") for row in summary_scoreboard_rows] == ["place-1", "place-2"]
    recent_standings = browser.find_elements(
        By.CSS_SELECTOR,
        "#history-list .history-game-button .place-1, #history-list .history-game-button .place-2",
    )
    assert [entry.text for entry in recent_standings] == ["Summary Winner", "Summary Finn"]
    assert [entry.get_attribute("class") for entry in recent_standings] == ["place-1", "place-2"]

    browser.find_element(By.ID, "game-summary-close").click()
    _wait(browser).until(lambda d: not d.find_element(By.ID, "game-summary-overlay").is_displayed())

    # The winner overlay should still be visible/functional after closing the summary.
    winner_overlay = browser.find_element(By.ID, "winner-overlay")
    assert winner_overlay.is_displayed()
    browser.find_element(By.ID, "winner-continue").click()
    _wait(browser).until(lambda d: not d.find_element(By.ID, "winner-overlay").is_displayed())


def test_180_turn_shows_five_second_fireworks(live_server, browser):
    """Any scored 180 briefly shows a non-blocking fireworks celebration."""
    browser.get(live_server)
    for player_name in ("Max 180", "Opponent"):
        add_player(browser, player_name)
        _select_player_checkbox(browser, player_name)

    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-55by5"))).click()
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "live-panel")))

    submit_standard_score_with_keypad(browser, 180)

    fireworks_overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "turn-fireworks-overlay")))
    assert fireworks_overlay.is_displayed()
    _wait(browser).until(ec.invisibility_of_element_located((By.ID, "turn-fireworks-overlay")))


def test_55_by_5_team_game_can_complete_end_to_end(live_server, browser):
    """A team 55 by 5 game can finish with custom team names preserved afterward."""
    browser.get(live_server)

    for player_name in ("Aria", "Bryn"):
        add_player(browser, player_name)
        player_checkbox = _wait(browser).until(
            ec.presence_of_element_located(
                (
                    By.XPATH,
                    f"//div[@id='selectable-players']//label[.//span[normalize-space()='{player_name}']]//input",
                )
            )
        )
        if not player_checkbox.is_selected():
            player_checkbox.click()

    team_mode = _wait(browser).until(ec.element_to_be_clickable((By.ID, "team-mode-teams")))
    if not team_mode.is_selected():
        team_mode.click()

    _wait(browser).until(ec.visibility_of_element_located((By.ID, "team-assignment")))
    team_a_name = browser.find_element(By.ID, "team-a-name")
    team_b_name = browser.find_element(By.ID, "team-b-name")
    team_a_name.clear()
    team_a_name.send_keys("Red Arrows")
    team_b_name.clear()
    team_b_name.send_keys("Blue Rockets")
    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-55by5"))).click()
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "live-panel")))

    scripted_turns = [
        ("Aria", 75),
        ("Bryn", 0),
        ("Aria", 75),
        ("Bryn", 0),
        ("Aria", 75),
        ("Bryn", 0),
        ("Aria", 50),
    ]

    for turn_number, (player_name, value) in enumerate(scripted_turns, start=1):
        _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "active-game-meta"), f"{player_name} to Throw"))
        submit_standard_score_with_keypad(browser, value)
        if turn_number < len(scripted_turns):
            wait_for_turn_count(browser, turn_number)

    winner_overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "winner-overlay")))
    assert winner_overlay.is_displayed()
    assert browser.find_element(By.ID, "winner-name").text.strip() == "Red Arrows"
    assert "Red Arrows, " in browser.find_element(By.ID, "history-list").text
    recent_standings = browser.find_elements(
        By.CSS_SELECTOR,
        "#history-list .history-game-button .place-1, #history-list .history-game-button .place-2",
    )
    assert [entry.text for entry in recent_standings] == ["Red Arrows", "Blue Rockets"]
    assert [entry.get_attribute("class") for entry in recent_standings] == ["place-1", "place-2"]

    browser.find_element(By.ID, "winner-view-summary").click()
    summary = _wait(browser).until(ec.visibility_of_element_located((By.ID, "game-summary-overlay")))
    assert "Winner:" not in summary.text
    team_rows = summary.find_elements(By.CSS_SELECTOR, "table tbody tr.team-header-row")
    assert [row.find_element(By.TAG_NAME, "td").text.strip() for row in team_rows] == [
        "Red Arrows",
        "Blue Rockets",
    ]
    assert [row.get_attribute("class") for row in team_rows] == ["team-header-row place-1", "team-header-row place-2"]
    browser.find_element(By.ID, "game-summary-close").click()
    _wait(browser).until(ec.invisibility_of_element_located((By.ID, "game-summary-overlay")))

    browser.find_element(By.ID, "winner-continue").click()
    _wait(browser).until(lambda d: not d.find_element(By.ID, "winner-overlay").is_displayed())
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "team-a-name")))

    team_mode = browser.find_element(By.ID, "team-mode-teams")
    assert team_mode.is_selected()
    assert browser.find_element(By.ID, "team-a-name").get_attribute("value") == "Red Arrows"
    assert browser.find_element(By.ID, "team-b-name").get_attribute("value") == "Blue Rockets"

    for player_name in ("Aria", "Bryn"):
        checkbox = browser.find_element(
            By.XPATH,
            f"//div[@id='selectable-players']//label[.//span[normalize-space()='{player_name}']]//input",
        )
        assert checkbox.is_selected()

    team_a_players = [
        item.text.strip() for item in browser.find_elements(By.CSS_SELECTOR, "#team-a-list li .sortable-player-name")
    ]
    team_b_players = [
        item.text.strip() for item in browser.find_elements(By.CSS_SELECTOR, "#team-b-list li .sortable-player-name")
    ]
    assert team_a_players == ["Aria"]
    assert team_b_players == ["Bryn"]


def test_english_cricket_shows_starting_roles_popup_before_game_start(live_server, browser):
    """English Cricket shows the starting-role chooser before entering live play."""
    browser.get(live_server)

    for player_name in ("Ivy", "Jules"):
        add_player(browser, player_name)
        player_checkbox = _wait(browser).until(
            ec.presence_of_element_located(
                (
                    By.XPATH,
                    f"//div[@id='selectable-players']//label[.//span[normalize-space()='{player_name}']]//input",
                )
            )
        )
        if not player_checkbox.is_selected():
            player_checkbox.click()

    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-english-cricket"))).click()
    popup = _wait(browser).until(ec.visibility_of_element_located((By.ID, "cricket-start-overlay")))

    assert "will" in popup.text.lower()
    assert len(browser.find_elements(By.NAME, "cricket-start-choice")) == 2
    assert browser.find_element(By.ID, "cricket-start-game").is_displayed()


def test_x01_shows_start_popup_with_defaults(live_server, browser):
    """The X01 start dialog exposes the default score, match, and starter settings."""
    browser.get(live_server)

    add_player(browser, "X01 Starter")
    player_checkbox = _wait(browser).until(
        ec.presence_of_element_located(
            (
                By.XPATH,
                "//div[@id='selectable-players']//label[.//span[normalize-space()='X01 Starter']]//input",
            )
        )
    )
    if not player_checkbox.is_selected():
        player_checkbox.click()

    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-x01"))).click()
    popup = _wait(browser).until(ec.visibility_of_element_located((By.ID, "x01-start-overlay")))

    assert popup.find_element(By.CSS_SELECTOR, "input[name='x01-starting-score'][value='501']").is_selected()
    assert Select(popup.find_element(By.ID, "x01-match-type")).first_selected_option.get_attribute("value") == "best_of"
    assert popup.find_element(By.ID, "x01-legs-value").get_attribute("value") == "3"

    starting_picker = Select(popup.find_element(By.ID, "x01-starting-entity"))
    option_labels = [option.text.strip() for option in starting_picker.options]
    assert option_labels == ["X01 Starter", "Random"]
    assert starting_picker.first_selected_option.text.strip() == "Random"

    browser.find_element(By.ID, "x01-start-game").click()
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "live-panel")))
    assert "501" in browser.find_element(By.ID, "scoreboard").text
    headers = browser.find_elements(By.CSS_SELECTOR, "#scoreboard-table thead th")
    visible_headers = [header.text.strip() for header in headers if header.is_displayed()]
    assert visible_headers == ["Player", "Remaining", "Legs", "Target"]

    match_status = browser.find_element(By.ID, "match-status-summary")
    assert match_status.is_displayed()
    assert "X01 Match:" in match_status.text
    assert "to 2" in match_status.text

    first_row_cells = browser.find_elements(By.CSS_SELECTOR, "#scoreboard tr")[0].find_elements(By.TAG_NAME, "td")
    assert [cell.text.strip() for cell in first_row_cells] == ["X01 Starter", "501", "0", "2"]


def test_hi_low_solo_game_can_complete_end_to_end_with_eliminations(live_server, browser):
    """A solo Hi/Low game supports elimination, skip flow, and winner overlay."""
    browser.get(live_server)
    start_hi_low_game(browser, ["Ari", "Bea", "Cal"], custom_bounds=(20, 60))

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "active-game-meta"), "Ari to Throw"))
    submit_standard_score_with_keypad(browser, 40)

    wait_for_turn_count(browser, 1)
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "active-game-meta"), "Bea to Throw"))
    ari_row = _wait(browser).until(
        ec.presence_of_element_located((By.XPATH, "//tbody[@id='scoreboard']/tr[td[normalize-space()='Ari']]"))
    )
    assert "eliminated-row" in ari_row.get_attribute("class")

    submit_standard_score_with_keypad(browser, 65)
    wait_for_turn_count(browser, 2)
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "active-game-meta"), "Cal to Throw"))

    submit_standard_score_with_keypad(browser, 65)

    winner_overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "winner-overlay")))
    assert winner_overlay.is_displayed()
    assert browser.find_element(By.ID, "winner-name").text.strip() == "Bea"

    browser.find_element(By.ID, "winner-view-summary").click()
    summary = _wait(browser).until(ec.visibility_of_element_located((By.ID, "game-summary-overlay")))
    rows = summary.find_elements(By.CSS_SELECTOR, "table tbody tr")
    assert [row.find_element(By.TAG_NAME, "td").text.strip() for row in rows[:2]] == ["Bea", "Cal"]
    assert "place-1" in rows[0].get_attribute("class")
    assert "place-2" in rows[1].get_attribute("class")
    assert "Winner:" not in summary.text


def test_hi_low_first_to_two_requires_two_leg_wins_end_to_end(live_server, browser):
    """Hi/Low first-to format does not finish until the configured leg target is reached."""
    browser.get(live_server)
    start_hi_low_game(browser, ["Ari", "Bea"], match_type="first_to", legs_value=2)

    submit_standard_score_with_keypad(browser, 30)
    wait_for_turn_count(browser, 1)
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "scoreboard"), "Bea"))
    assert not browser.find_element(By.ID, "winner-overlay").is_displayed()

    submit_standard_score_with_keypad(browser, 40)
    wait_for_turn_count(browser, 2)
    assert not browser.find_element(By.ID, "winner-overlay").is_displayed()

    submit_standard_score_with_keypad(browser, 40)
    winner_overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "winner-overlay")))
    assert winner_overlay.is_displayed()
    assert browser.find_element(By.ID, "winner-name").text.strip() == "Bea"


def test_hi_low_team_game_can_finish_by_team_survival(live_server, browser):
    """A team Hi/Low game ends when one team has no active players left."""
    browser.get(live_server)

    for player_name in ("A Team 1", "B Team 1", "A Team 2", "B Team 2"):
        add_player(browser, player_name)
        player_checkbox = _wait(browser).until(
            ec.presence_of_element_located(
                (
                    By.XPATH,
                    f"//div[@id='selectable-players']//label[.//span[normalize-space()='{player_name}']]//input",
                )
            )
        )
        if not player_checkbox.is_selected():
            player_checkbox.click()

    team_mode = _wait(browser).until(ec.element_to_be_clickable((By.ID, "team-mode-teams")))
    if not team_mode.is_selected():
        team_mode.click()

    _wait(browser).until(ec.visibility_of_element_located((By.ID, "team-assignment")))
    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-hi-low"))).click()
    popup = _wait(browser).until(ec.visibility_of_element_located((By.ID, "hi-low-start-overlay")))
    popup.find_element(By.ID, "hi-low-start-game").click()
    _wait(browser).until(ec.invisibility_of_element_located((By.ID, "hi-low-start-overlay")))
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "live-panel")))

    scripted_turns = [
        ("A Team 1", 70),
        ("B Team 1", 70),
        ("A Team 2", 50),
        ("B Team 2", 50),
    ]

    for turn_number, (player_name, value) in enumerate(scripted_turns, start=1):
        _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "active-game-meta"), f"{player_name} to Throw"))
        submit_standard_score_with_keypad(browser, value)
        if turn_number < len(scripted_turns):
            wait_for_turn_count(browser, turn_number)

    winner_overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "winner-overlay")))
    assert winner_overlay.is_displayed()
    assert browser.find_element(By.ID, "winner-name").text.strip() == "Team A"


def test_x01_singles_game_can_complete_end_to_end(live_server, browser):
    """A solo X01 game can play through checkout and show the winner overlay."""
    browser.get(live_server)
    start_x01_game(browser, ["Ava", "Bea"], starting_score="101")

    submit_standard_score_with_keypad(browser, 60)

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "scoreboard"), "41"))
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "turn-player-name"), "Bea"))
    submit_standard_score_with_keypad(browser, 0)
    wait_for_turn_count(browser, 2)
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "turn-player-name"), "Ava"))
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "x01-checkout-hint"), "9 D16"))

    submit_standard_score_with_keypad(browser, 41)

    winner_overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "winner-overlay")))
    assert winner_overlay.is_displayed()
    assert browser.find_element(By.ID, "winner-name").text.strip() == "Ava"

    browser.find_element(By.ID, "winner-view-summary").click()
    summary = _wait(browser).until(ec.visibility_of_element_located((By.ID, "game-summary-overlay")))
    rows = summary.find_elements(By.CSS_SELECTOR, "table tbody tr")
    assert [row.find_element(By.TAG_NAME, "td").text.strip() for row in rows] == ["Ava", "Bea"]
    assert "place-1" in rows[0].get_attribute("class")
    assert "place-2" in rows[1].get_attribute("class")
    assert "Winner:" not in summary.text
    recent_standings = browser.find_elements(
        By.CSS_SELECTOR,
        "#history-list .history-game-button .place-1, #history-list .history-game-button .place-2",
    )
    assert [entry.text for entry in recent_standings] == ["Ava", "Bea"]


@pytest.mark.parametrize("team_mode", ["solo", "teams"])
def test_x01_previous_scores_follow_active_player_and_undo(live_server, browser, team_mode):
    browser.get(live_server)
    start_x01_game(browser, ["Ava", "Bea"], starting_score="101", team_mode=team_mode, match_type="first_to", legs_value=3)

    def previous_scores():
        return [item.text.strip() for item in browser.find_elements(By.CSS_SELECTOR, "#x01-previous-scores li")]

    assert previous_scores() == []
    for turn_count, score in enumerate((60, 20, 0, 180), start=1):
        submit_standard_score_with_keypad(browser, score)
        wait_for_turn_count(browser, turn_count)
    _wait(browser).until(lambda d: previous_scores() == ["0", "60"])
    assert browser.find_element(By.ID, "turn-player-name").text.strip() == "Ava"

    submit_standard_score_with_keypad(browser, 40)
    wait_for_turn_count(browser, 5)
    _wait(browser).until(lambda d: previous_scores() == ["Bust", "20"])

    browser.find_element(By.CSS_SELECTOR, "#standard-score-keypad [data-keypad-action='undo']").click()
    _wait(browser).until(lambda d: previous_scores() == ["0", "60"])
    browser.get(live_server)
    _wait(browser).until(lambda d: previous_scores() == ["0", "60"])
    assert browser.find_element(By.ID, "turn-player-name").text.strip() == "Ava"


def test_x01_previous_scores_reset_for_a_new_leg_and_return_on_undo(live_server, browser):
    browser.get(live_server)
    start_x01_game(browser, ["Ava"], starting_score="101", legs_value=3)
    for turn_count, score in enumerate((60, 41), start=1):
        submit_standard_score_with_keypad(browser, score)
        wait_for_turn_count(browser, turn_count)
    assert browser.find_elements(By.CSS_SELECTOR, "#x01-previous-scores li") == []
    assert browser.execute_script("return state.game.turns.map(turn => turn.total_points);") == [60, 41]
    browser.get(live_server)
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "standard-score-keypad")))
    assert browser.find_elements(By.CSS_SELECTOR, "#x01-previous-scores li") == []
    browser.find_element(By.CSS_SELECTOR, "#standard-score-keypad [data-keypad-action='undo']").click()
    _wait(browser).until(
        lambda d: [item.text.strip() for item in d.find_elements(By.CSS_SELECTOR, "#x01-previous-scores li")] == ["60"]
    )


@pytest.mark.parametrize("team_mode", ["solo", "teams"])
def test_x01_previous_scores_only_show_current_leg_for_each_player(live_server, browser, team_mode):
    browser.get(live_server)
    start_x01_game(browser, ["Ava", "Bea"], starting_score="101", team_mode=team_mode, match_type="first_to", legs_value=3)
    for turn_count, score in enumerate((60, 20, 41), start=1):
        submit_standard_score_with_keypad(browser, score)
        wait_for_turn_count(browser, turn_count)

    def previous_scores():
        return [item.text.strip() for item in browser.find_elements(By.CSS_SELECTOR, "#x01-previous-scores li")]

    assert browser.find_element(By.ID, "turn-player-name").text.strip() == "Bea"
    assert previous_scores() == []
    submit_standard_score_with_keypad(browser, 40)
    wait_for_turn_count(browser, 4)
    assert browser.find_element(By.ID, "turn-player-name").text.strip() == "Ava"
    assert previous_scores() == []
    submit_standard_score_with_keypad(browser, 20)
    wait_for_turn_count(browser, 5)
    assert browser.find_element(By.ID, "turn-player-name").text.strip() == "Bea"
    assert previous_scores() == ["40"]
    submit_standard_score_with_keypad(browser, 61)
    wait_for_turn_count(browser, 6)
    assert browser.find_element(By.ID, "turn-player-name").text.strip() == "Ava"
    assert previous_scores() == []
    browser.find_element(By.CSS_SELECTOR, "#standard-score-keypad [data-keypad-action='undo']").click()
    _wait(browser).until(lambda d: previous_scores() == ["40"])
    assert browser.find_element(By.ID, "turn-player-name").text.strip() == "Bea"


@pytest.mark.parametrize("viewport", [(1366, 768), (390, 844), (320, 568)])
def test_x01_previous_scores_use_two_columns_and_remain_scrollable(live_server, browser, viewport):
    browser.get(live_server)
    start_x01_game(browser, ["Ava"], starting_score="501", match_type="first_to", legs_value=3)
    for turn_count, score in enumerate((10, 20, 30, 40, 50, 60, 0, 180, 180), start=1):
        submit_standard_score_with_keypad(browser, score)
        wait_for_turn_count(browser, turn_count)

    browser.page.set_viewport_size({"width": viewport[0], "height": viewport[1]})
    scores = browser.page.locator("#x01-previous-scores")
    items = scores.locator("li")
    _wait(browser).until(
        lambda _: items.all_text_contents() == ["Bust", "180", "0", "60", "50", "40", "30", "20", "10"]
    )
    first, second, third = (items.nth(index).bounding_box() for index in range(3))
    name = browser.page.locator("#turn-player-name").bounding_box()
    assert first["y"] - (name["y"] + name["height"]) >= 16
    assert first["y"] == second["y"] and first["x"] < second["x"]
    assert third["y"] > first["y"] and third["x"] == first["x"]
    score_bounds = scores.bounding_box()
    assert abs((score_bounds["x"] + score_bounds["width"] / 2) - (name["x"] + name["width"] / 2)) <= 1
    assert items.evaluate_all("""elements => elements.every(element => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const text = range.getBoundingClientRect();
        const cell = element.getBoundingClientRect();
        return Math.abs((text.left + text.width / 2) - (cell.left + cell.width / 2)) <= 1;
    })""")
    assert items.evaluate_all("(els) => els.every(el => el.scrollWidth <= el.clientWidth)")
    if viewport[0] <= 390:
        assert scores.evaluate("(el) => el.scrollHeight > el.clientHeight")
        scores.evaluate("(el) => el.scrollTop = el.scrollHeight")
        assert scores.evaluate("(el) => el.scrollTop") > 0
    assert scores.evaluate("(el) => getComputedStyle(el).color") == "rgb(255, 255, 255)"
    assert browser.page.evaluate("document.fonts.check('700 24px \"Cabin Sketch\"')")
    assert browser.page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    assert browser.find_element(By.ID, "standard-score-keypad").is_displayed()


def record_speech(browser):
    browser.execute_script(
        """
        window.__spokenTexts = [];
        Object.defineProperty(window, 'speechSynthesis', {
            configurable: true,
            value: {
                speak(utterance) {
                    window.__spokenTexts.push(utterance.text);
                    if (typeof utterance.onstart === 'function') utterance.onstart();
                    if (typeof utterance.onend === 'function') utterance.onend();
                },
                resume() {},
                cancel() {},
                getVoices() { return []; },
                addEventListener() {},
            },
        });
        """
    )


def test_x01_turn_speech_announces_checkout_once(live_server, browser):
    """A scored X01 turn only announces the checkout prompt once."""
    browser.get(live_server)
    record_speech(browser)
    start_x01_game(browser, ["Ava"], starting_score="101")

    submit_standard_score_with_keypad(browser, 60)

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "x01-checkout-hint"), "9 D16"))
    spoken_texts = browser.execute_script("return window.__spokenTexts;")
    assert spoken_texts.count("Ava, you require 41") == 1


def test_x01_no_score_is_announced_for_button_and_zero_entry(live_server, browser):
    browser.get(live_server)
    record_speech(browser)
    start_x01_game(browser, ["Ava"], starting_score="101")
    browser.execute_script("window.__spokenTexts = [];")

    browser.find_element(By.ID, "no-score").click()
    _wait(browser).until(lambda d: "No score" in d.execute_script("return window.__spokenTexts;"))
    wait_for_turn_count(browser, 1)

    submit_standard_score_with_keypad(browser, 0)
    _wait(browser).until(lambda d: d.execute_script("return window.__spokenTexts;").count("No score") == 2)
    wait_for_turn_count(browser, 2)

    submit_standard_score_with_keypad(browser, 60)
    _wait(browser).until(lambda d: "60" in d.execute_script("return window.__spokenTexts;"))
    assert "0" not in browser.execute_script("return window.__spokenTexts;")


def test_x01_next_leg_starts_with_other_player_after_nonstarter_wins(live_server, browser):
    browser.get(live_server)
    start_x01_game(browser, ["Ava", "Bea"], starting_score="101", match_type="first_to", legs_value=3)

    submit_standard_score_with_keypad(browser, 0)
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "turn-player-name"), "Bea"))
    submit_standard_score_with_keypad(browser, 101)
    wait_for_turn_count(browser, 2)
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "turn-player-name"), "Bea"))

    submit_standard_score_with_keypad(browser, 101)
    wait_for_turn_count(browser, 3)
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "turn-player-name"), "Ava"))


def test_x01_first_to_three_requires_three_legs_to_win_end_to_end(live_server, browser):
    """First-to X01 does not finish until the configured leg target is reached."""
    browser.get(live_server)
    start_x01_game(
        browser,
        ["Ava"],
        starting_score="101",
        match_type="first_to",
        legs_value=3,
    )

    submit_standard_score_with_keypad(browser, 101)
    wait_for_turn_count(browser, 1)
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "scoreboard"), "101"))
    assert not browser.find_element(By.ID, "winner-overlay").is_displayed()

    submit_standard_score_with_keypad(browser, 101)
    wait_for_turn_count(browser, 2)
    assert not browser.find_element(By.ID, "winner-overlay").is_displayed()

    submit_standard_score_with_keypad(browser, 101)
    winner_overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "winner-overlay")))
    assert winner_overlay.is_displayed()
    assert browser.find_element(By.ID, "winner-name").text.strip() == "Ava"


def test_x01_scoreboard_legs_and_target_increment_each_new_leg(live_server, browser):
    """X01 scoreboard leg counts advance while the target stays fixed across legs."""
    browser.get(live_server)
    start_x01_game(
        browser,
        ["Ava"],
        starting_score="101",
        match_type="first_to",
        legs_value=3,
    )

    def scoreboard_row_values():
        row = _wait(browser).until(ec.presence_of_all_elements_located((By.CSS_SELECTOR, "#scoreboard tr")))[0]
        cells = row.find_elements(By.TAG_NAME, "td")
        return [cell.text.strip() for cell in cells]

    assert scoreboard_row_values() == ["Ava", "101", "0", "3"]

    submit_standard_score_with_keypad(browser, 101)
    wait_for_turn_count(browser, 1)
    _wait(browser).until(lambda d: scoreboard_row_values() == ["Ava", "101", "1", "3"])

    submit_standard_score_with_keypad(browser, 101)
    wait_for_turn_count(browser, 2)
    _wait(browser).until(lambda d: scoreboard_row_values() == ["Ava", "101", "2", "3"])


def test_x01_best_of_three_finishes_after_two_legs_end_to_end(live_server, browser):
    """Best-of-three X01 finishes as soon as one side secures two legs."""
    browser.get(live_server)
    start_x01_game(
        browser,
        ["Nora"],
        starting_score="101",
        match_type="best_of",
        legs_value=3,
    )

    submit_standard_score_with_keypad(browser, 101)
    wait_for_turn_count(browser, 1)
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "scoreboard"), "101"))
    assert not browser.find_element(By.ID, "winner-overlay").is_displayed()

    submit_standard_score_with_keypad(browser, 101)
    winner_overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "winner-overlay")))
    assert winner_overlay.is_displayed()
    assert browser.find_element(By.ID, "winner-name").text.strip() == "Nora"


def test_x01_team_game_can_complete_end_to_end(live_server, browser):
    """A team X01 game can complete end to end with shared team scoring."""
    browser.get(live_server)
    start_x01_game(browser, ["Aria", "Bryn"], starting_score="101", team_mode="teams")

    scoreboard = _wait(browser).until(ec.visibility_of_element_located((By.ID, "scoreboard")))
    assert "Team A" in scoreboard.text
    assert "Team B" in scoreboard.text

    submit_standard_score_with_keypad(browser, 60)
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "scoreboard"), "41"))
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "turn-player-name"), "Bryn"))

    submit_standard_score_with_keypad(browser, 0)
    wait_for_turn_count(browser, 2)
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "turn-player-name"), "Aria"))

    submit_standard_score_with_keypad(browser, 41)

    winner_overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "winner-overlay")))
    assert winner_overlay.is_displayed()
    assert browser.find_element(By.ID, "winner-name").text.strip() == "Team A"


def test_x01_team_mode_can_choose_team_b_to_throw_first(live_server, browser):
    """Team X01 can be configured so Team B throws the opening turn."""
    browser.get(live_server)
    start_x01_game(
        browser,
        ["Aria", "Bryn"],
        starting_score="101",
        team_mode="teams",
        starting_entity="team_b",
    )

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "turn-player-name"), "Bryn"))


def test_english_cricket_rejects_more_than_two_individual_players(live_server, browser):
    """English Cricket blocks solo starts unless exactly two players are selected."""
    browser.get(live_server)

    for player_name in ("Ivy", "Jules", "Kai"):
        add_player(browser, player_name)
        player_checkbox = _wait(browser).until(
            ec.presence_of_element_located(
                (
                    By.XPATH,
                    f"//div[@id='selectable-players']//label[.//span[normalize-space()='{player_name}']]//input",
                )
            )
        )
        if not player_checkbox.is_selected():
            player_checkbox.click()

    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-english-cricket"))).click()

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "bust-banner"), "Select exactly two players or teams to play English Cricket."))
    _wait(browser).until(lambda d: "visible" in d.find_element(By.ID, "bust-banner").get_attribute("class"))
    assert not browser.find_element(By.ID, "cricket-start-overlay").is_displayed()


def test_noughts_and_crosses_team_mode_can_start(live_server, browser):
    """Noughts and Crosses can start in team mode once both teams are assigned."""
    browser.get(live_server)

    for player_name in ("Nora", "Omar", "Pia", "Quin"):
        add_player(browser, player_name)
        player_checkbox = _wait(browser).until(
            ec.presence_of_element_located(
                (
                    By.XPATH,
                    f"//div[@id='selectable-players']//label[.//span[normalize-space()='{player_name}']]//input",
                )
            )
        )
        if not player_checkbox.is_selected():
            player_checkbox.click()

    team_mode = _wait(browser).until(ec.element_to_be_clickable((By.ID, "team-mode-teams")))
    if not team_mode.is_selected():
        team_mode.click()

    _wait(browser).until(ec.visibility_of_element_located((By.ID, "team-assignment")))
    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-noughts-and-crosses"))).click()

    _wait(browser).until(ec.visibility_of_element_located((By.ID, "live-panel")))
    dashboard = _wait(browser).until(ec.visibility_of_element_located((By.ID, "noughts-dashboard")))
    assert "Team A" in dashboard.text
    assert "Team B" in dashboard.text


def test_noughts_and_crosses_rejects_more_than_two_individual_players(live_server, browser):
    """Solo Noughts rejects starts with more than two selected players."""
    browser.get(live_server)

    for player_name in ("Rae", "Seth", "Tia"):
        add_player(browser, player_name)
        player_checkbox = _wait(browser).until(
            ec.presence_of_element_located(
                (
                    By.XPATH,
                    f"//div[@id='selectable-players']//label[.//span[normalize-space()='{player_name}']]//input",
                )
            )
        )
        if not player_checkbox.is_selected():
            player_checkbox.click()

    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-noughts-and-crosses"))).click()

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "bust-banner"), "Select exactly two players to play Noughts and Crosses."))
    _wait(browser).until(lambda d: "visible" in d.find_element(By.ID, "bust-banner").get_attribute("class"))
    assert not browser.find_element(By.ID, "live-panel").is_displayed()


def test_submit_turn_updates_score_and_clears_input(live_server, browser):
    """Submitting a 55 by 5 turn updates the board and clears the keypad display."""
    browser.get(live_server)
    start_single_player_game(browser, "Bob")

    turn_total = browser.find_element(By.ID, "turn-total")
    assert turn_total.get_attribute("readonly") is not None
    submit_standard_score_with_keypad(browser, 15)

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "scoreboard"), "3"))
    _wait(browser).until(lambda d: d.find_element(By.ID, "turn-total").get_attribute("value") == "")

    scoreboard_text = browser.find_element(By.ID, "scoreboard").text
    assert "Bob" in scoreboard_text
    assert "3" in scoreboard_text
    assert "260" in scoreboard_text


def test_english_cricket_live_view_uses_two_panels(live_server, browser):
    """English Cricket live play shows separate bowling and batting control panels."""
    browser.get(live_server)
    start_cricket_game(browser, "Ivy", "Jules")

    bowling_panel = _wait(browser).until(ec.visibility_of_element_located((By.ID, "cricket-bowling-panel")))
    batting_panel = browser.find_element(By.ID, "cricket-batting-panel")
    batting_input = browser.find_element(By.ID, "cricket-batting-total")

    assert "bowling side" in bowling_panel.text.lower()
    assert "batting side" in batting_panel.text.lower()
    assert "this throw:" not in bowling_panel.text.lower()
    assert "maximum 6 per throw" not in bowling_panel.text.lower()
    assert "click any bull markers" not in bowling_panel.text.lower()
    assert len(browser.find_elements(By.CSS_SELECTOR, "#cricket-bowling-panel .bullseye-chip")) == 10
    assert not batting_input.is_enabled()
    assert "Jules to Throw" in browser.find_element(By.ID, "active-game-meta").text

    cricket_undo = browser.find_element(By.ID, "cricket-undo-turn")
    assert cricket_undo.is_displayed()

    bull_buttons = browser.find_elements(By.CSS_SELECTOR, "#cricket-bowling-panel .bullseye-chip:not([disabled])")
    assert len(bull_buttons) == 10
    for index in (0, 2, 4, 6, 8, 9):
        browser.find_elements(By.CSS_SELECTOR, "#cricket-bowling-panel .bullseye-chip:not([disabled])")[index].click()

    _wait(browser).until(lambda d: len(d.find_elements(By.CSS_SELECTOR, "#cricket-bowling-panel .bullseye-chip.is-selected")) == 6)
    browser.find_element(By.ID, "cricket-submit-bowling").click()

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "active-game-meta"), "Ivy to Throw"))
    _wait(browser).until(lambda d: len(d.find_elements(By.CSS_SELECTOR, "#cricket-bowling-panel .bullseye-chip.is-hit")) == 6)
    _wait(browser).until(lambda d: d.find_element(By.ID, "cricket-batting-total").is_enabled())
    submit_cricket_score_with_keypad(browser, 60)

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "active-game-meta"), "Jules to Throw"))
    browser.find_element(By.ID, "cricket-undo-turn").click()

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "active-game-meta"), "Ivy to Throw"))
    assert browser.find_element(By.ID, "message").text.strip() == ""
    updated_bowling_panel = browser.find_element(By.ID, "cricket-bowling-panel")
    assert "is-inactive" in updated_bowling_panel.get_attribute("class")


def test_english_cricket_shows_target_and_remaining_runs_in_second_innings(live_server, browser):
    """Second-innings Cricket batting shows the chase target and remaining runs."""
    browser.get(live_server)
    start_cricket_game(browser, "Ivy", "Jules")

    for index in (0, 2, 4, 6, 8, 9):
        browser.find_elements(By.CSS_SELECTOR, "#cricket-bowling-panel .bullseye-chip:not([disabled])")[index].click()
    _wait(browser).until(lambda d: len(d.find_elements(By.CSS_SELECTOR, "#cricket-bowling-panel .bullseye-chip.is-selected")) == 6)
    browser.find_element(By.ID, "cricket-submit-bowling").click()

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "active-game-meta"), "Ivy to Throw"))
    _wait(browser).until(lambda d: d.find_element(By.ID, "cricket-batting-total").is_enabled())
    submit_cricket_score_with_keypad(browser, 60)

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "active-game-meta"), "Jules to Throw"))
    for _ in range(4):
        browser.find_elements(By.CSS_SELECTOR, "#cricket-bowling-panel .bullseye-chip:not([disabled]):not(.is-selected)")[0].click()
    _wait(browser).until(lambda d: len(d.find_elements(By.CSS_SELECTOR, "#cricket-bowling-panel .bullseye-chip.is-selected")) == 4)
    browser.find_element(By.ID, "cricket-submit-bowling").click()

    _wait(browser).until(lambda d: "jules" in d.find_element(By.ID, "cricket-batting-panel").text.lower())
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "cricket-batting-panel"), "TARGET"))
    batting_panel = browser.find_element(By.ID, "cricket-batting-panel")
    panel_text = batting_panel.text.lower()
    assert "target" in panel_text
    assert "remaining runs" in panel_text
    assert "21" in panel_text


def test_english_cricket_game_can_complete_end_to_end(live_server, browser):
    """English Cricket completes both innings and records the chasing team's win."""
    browser.get(live_server)
    start_cricket_game(browser, "Cricket A", "Cricket B")

    submit_cricket_wickets(browser, 6)
    _wait(browser).until(
        ec.text_to_be_present_in_element((By.ID, "active-game-meta"), "Cricket A to Throw")
    )
    submit_cricket_score_with_keypad(browser, 60)

    _wait(browser).until(
        ec.text_to_be_present_in_element((By.ID, "active-game-meta"), "Cricket B to Throw")
    )
    submit_cricket_wickets(browser, 4)
    _wait(browser).until(
        ec.text_to_be_present_in_element((By.ID, "cricket-batting-panel"), "TARGET")
    )

    _wait(browser).until(
        ec.text_to_be_present_in_element((By.ID, "active-game-meta"), "Cricket A to Throw")
    )
    submit_cricket_wickets(browser, 6)
    _wait(browser).until(
        ec.text_to_be_present_in_element((By.ID, "active-game-meta"), "Cricket B to Throw")
    )
    submit_cricket_score_with_keypad(browser, 65)

    winner_overlay = _wait(browser).until(
        ec.visibility_of_element_located((By.ID, "winner-overlay"))
    )
    assert winner_overlay.is_displayed()
    assert browser.find_element(By.ID, "winner-name").text.strip() == "Cricket B"

    summary = _wait(browser).until(ec.visibility_of_element_located((By.ID, "game-summary-overlay")))
    assert "Winner:" not in summary.text
    rows = summary.find_elements(By.CSS_SELECTOR, ".cricket-summary-table tbody tr")
    assert [[cell.text for cell in row.find_elements(By.TAG_NAME, "td")] for row in rows] == [
        ["Cricket B", "25", "10"],
        ["Cricket A", "20", "6"],
    ]
    assert [row.get_attribute("class") for row in rows] == ["place-1", "place-2"]
    assert summary.find_elements(By.CSS_SELECTOR, ".cricket-summary-table button, .cricket-summary-table input") == []
    assert browser.execute_script(
        "return arguments[0].getBoundingClientRect().right <= arguments[1].getBoundingClientRect().right",
        summary.find_element(By.CSS_SELECTOR, ".cricket-summary-table"),
        summary.find_element(By.ID, "game-summary-body"),
    )
    assert browser.execute_script(
        "return winnerDisplayName(arguments[0])",
        {
            "game_type": "english_cricket",
            "team_mode": "solo",
            "winner_team": "team_b",
            "winner_player_id": None,
            "team_names": {"team_a": "Team A", "team_b": "Team B"},
            "players": [{"id": 1, "name": "Anne"}, {"id": 2, "name": "Lee"}],
        },
    ) == "Lee"

    history_text = browser.find_element(By.ID, "history-list").text
    assert "[English Cricket]" in history_text
    assert "Cricket B, " in history_text
    recent_standings = browser.find_elements(
        By.CSS_SELECTOR,
        "#history-list .history-game-button .place-1, #history-list .history-game-button .place-2",
    )
    assert [entry.text for entry in recent_standings] == ["Cricket B", "Cricket A"]


def test_english_cricket_shows_message_only_when_more_than_six_marks_selected(live_server, browser):
    """Cricket warns only after submitting more than six selected wicket marks."""
    browser.get(live_server)
    start_cricket_game(browser, "Kai", "Lena")

    bull_buttons = browser.find_elements(By.CSS_SELECTOR, "#cricket-bowling-panel .bullseye-chip:not([disabled])")
    assert len(bull_buttons) == 10
    assert "at most 6 wicket marks" not in browser.find_element(By.ID, "message").text

    for index in range(7):
        browser.find_elements(By.CSS_SELECTOR, "#cricket-bowling-panel .bullseye-chip:not([disabled])")[index].click()

    assert "at most 6 wicket marks" not in browser.find_element(By.ID, "message").text
    browser.find_element(By.ID, "cricket-submit-bowling").click()

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "message"), "at most 6 wicket marks"))
    assert "Lena to Throw" in browser.find_element(By.ID, "active-game-meta").text


def test_quit_requires_confirmation(live_server, browser):
    """Quitting a live game respects cancel first and only exits after confirmation."""
    browser.get(live_server)
    start_single_player_game(browser, "Charlie")

    browser.execute_script("window.confirm = function () { return false; };")
    browser.find_element(By.ID, "quit-game").click()

    _wait(browser).until(ec.visibility_of_element_located((By.CSS_SELECTOR, "#active-game-meta .current-player")))
    assert browser.find_element(By.ID, "live-panel").is_displayed()

    browser.execute_script("window.confirm = function () { return true; };")
    browser.find_element(By.ID, "quit-game").click()

    _wait(browser).until(lambda d: not d.find_element(By.ID, "live-panel").is_displayed())
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "hero-title"), "Set Up Your Darts Game"))
    assert "Pick your players" in browser.find_element(By.ID, "hero-subtitle").text
    assert browser.find_element(By.ID, "selected-game-label").text.strip() == ""
    assert browser.find_element(By.ID, "setup-panel").is_displayed()
    assert browser.find_element(By.ID, "message").text.strip() == ""


def test_quit_restores_selected_players_in_setup(live_server, browser):
    """Quitting a game returns to setup with the prior player selection restored."""
    browser.get(live_server)

    for player_name in ("Charlie", "Dana"):
        add_player(browser, player_name)
        player_checkbox = _wait(browser).until(
            ec.presence_of_element_located(
                (
                    By.XPATH,
                    f"//div[@id='selectable-players']//label[.//span[normalize-space()='{player_name}']]//input",
                )
            )
        )
        if not player_checkbox.is_selected():
            player_checkbox.click()

    _wait(browser).until(ec.element_to_be_clickable((By.ID, "choose-55by5"))).click()
    _wait(browser).until(ec.visibility_of_element_located((By.ID, "live-panel")))

    browser.execute_script("window.confirm = function () { return true; };")
    browser.find_element(By.ID, "quit-game").click()

    _wait(browser).until(ec.visibility_of_element_located((By.ID, "setup-panel")))
    assert browser.find_element(By.ID, "message").text.strip() == ""

    selected_names = [
        item.text.strip() for item in browser.find_elements(By.CSS_SELECTOR, "#order-list li .sortable-player-name")
    ]
    assert selected_names == ["Charlie", "Dana"]

    for player_name in ("Charlie", "Dana"):
        checkbox = browser.find_element(
            By.XPATH,
            f"//div[@id='selectable-players']//label[.//span[normalize-space()='{player_name}']]//input",
        )
        assert checkbox.is_selected()


def test_bust_shows_red_banner_for_three_seconds(live_server, browser):
    """A bust shows the red banner immediately and then dismisses after a short delay."""
    browser.get(live_server)
    start_single_player_game(browser, "Dana")

    turn_values = [75, 75, 75, 15, 15, 15]

    for turn_number, value in enumerate(turn_values, start=1):
        submit_standard_score_with_keypad(browser, value)
        wait_for_turn_count(browser, turn_number)

    # Final 15 causes bust; assert the banner immediately rather than after score refresh.
    submit_standard_score_with_keypad(browser, 15)
    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "bust-banner"), "Bust"))
    _wait(browser).until(lambda d: "visible" in d.find_element(By.ID, "bust-banner").get_attribute("class"))
    WebDriverWait(browser, 5).until(
        lambda d: "visible" not in d.find_element(By.ID, "bust-banner").get_attribute("class")
    )


def test_non_divisible_by_five_shows_popup_and_keeps_total(live_server, browser):
    """Non-divisible scores show a warning while leaving the running total unchanged."""
    browser.get(live_server)
    start_single_player_game(browser, "Eve")

    submit_standard_score_with_keypad(browser, 12)

    _wait(browser).until(ec.text_to_be_present_in_element((By.ID, "score-warning-banner"), "Total scored must be divisible by 5."))
    _wait(browser).until(lambda d: "visible" in d.find_element(By.ID, "score-warning-banner").get_attribute("class"))
    wait_for_turn_count(browser, 1)

    scoreboard_text = browser.find_element(By.ID, "scoreboard").text
    assert "Eve" in scoreboard_text
    assert "0" in scoreboard_text


# ---------------------------------------------------------------------------
# Noughts and Crosses – individual play
# ---------------------------------------------------------------------------

def test_noughts_individual_x_o_pills_show_player_names(live_server, browser):
    """X and O side pills display the individual player names."""
    browser.get(live_server)
    start_noughts_game(browser, "Alice", "Bob")

    dashboard = browser.find_element(By.ID, "noughts-dashboard")
    pills = dashboard.find_elements(By.CSS_SELECTOR, ".noughts-side-pill")
    pill_text = " ".join(p.text for p in pills)
    assert "Alice" in pill_text
    assert "Bob" in pill_text


def test_noughts_individual_cell_can_be_claimed_with_x(live_server, browser):
    """Clicking an unclaimed cell and choosing X marks it as X."""
    browser.get(live_server)
    start_noughts_game(browser, "Clara", "Dan")

    noughts_click_cell(browser, 0, "X")

    cell = browser.find_element(By.CSS_SELECTOR, "[data-board-index='0']")
    assert "is-x" in cell.get_attribute("class")
    assert cell.find_element(By.CSS_SELECTOR, ".noughts-cell-mark").text.strip() == "X"


def test_noughts_individual_cell_can_be_claimed_with_o(live_server, browser):
    """Clicking an unclaimed cell and choosing O marks it as O."""
    browser.get(live_server)
    start_noughts_game(browser, "Eli", "Fay")

    noughts_click_cell(browser, 1, "O")

    cell = browser.find_element(By.CSS_SELECTOR, "[data-board-index='1']")
    assert "is-o" in cell.get_attribute("class")
    assert cell.find_element(By.CSS_SELECTOR, ".noughts-cell-mark").text.strip() == "O"


def test_noughts_individual_turn_appears_in_turn_log(live_server, browser):
    """Each claimed cell is recorded in the turns list."""
    browser.get(live_server)
    start_noughts_game(browser, "Grace", "Hal")

    noughts_click_cell(browser, 2, "X")
    wait_for_turn_count(browser, 1)

    noughts_click_cell(browser, 3, "O")
    wait_for_turn_count(browser, 2)


def test_noughts_individual_undo_button_is_visible_and_functional(live_server, browser):
    """Undo removes the last claimed cell from the board."""
    browser.get(live_server)
    start_noughts_game(browser, "Ida", "Jake")

    noughts_click_cell(browser, 4, "X")
    wait_for_turn_count(browser, 1)

    undo_btn = _wait(browser).until(ec.element_to_be_clickable((By.ID, "cricket-undo-turn")))
    assert undo_btn.is_displayed()
    undo_btn.click()

    # Cell should be unclaimed again
    cell = _wait(browser).until(
        lambda d: d.find_element(By.CSS_SELECTOR, "[data-board-index='4']")
    )
    _wait(browser).until(lambda d: "is-marked" not in d.find_element(By.CSS_SELECTOR, "[data-board-index='4']").get_attribute("class"))
    assert browser.find_element(By.ID, "message").text.strip() == ""


def test_noughts_individual_undo_preserves_other_cells(live_server, browser):
    """Undoing the last move does not disturb previously claimed cells."""
    browser.get(live_server)
    start_noughts_game(browser, "Kim", "Leo")

    noughts_click_cell(browser, 0, "X")
    wait_for_turn_count(browser, 1)
    noughts_click_cell(browser, 1, "O")
    wait_for_turn_count(browser, 2)

    browser.find_element(By.ID, "cricket-undo-turn").click()

    # Cell 0 (first move) must still be claimed
    _wait(browser).until(lambda d: "is-marked" in d.find_element(By.CSS_SELECTOR, "[data-board-index='0']").get_attribute("class"))
    # Cell 1 (undone move) must be unclaimed
    _wait(browser).until(lambda d: "is-marked" not in d.find_element(By.CSS_SELECTOR, "[data-board-index='1']").get_attribute("class"))
    assert browser.find_element(By.ID, "message").text.strip() == ""


def test_noughts_individual_winning_line_shows_winner_overlay(live_server, browser):
    """Completing a three-in-a-row triggers the winner overlay."""
    browser.get(live_server)
    start_noughts_game(browser, "Mia", "Ned")

    # Claim cells 0, 1, 2 with X (rows 0–2 of the top row) to make X win
    # Alternate marks: Mia=X, Ned=O
    noughts_click_cell(browser, 0, "X")
    wait_for_turn_count(browser, 1)
    noughts_click_cell(browser, 3, "O")
    wait_for_turn_count(browser, 2)
    noughts_click_cell(browser, 1, "X")
    wait_for_turn_count(browser, 3)
    noughts_click_cell(browser, 4, "O")
    wait_for_turn_count(browser, 4)
    noughts_click_cell(browser, 2, "X")

    # Winner overlay must appear
    overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "winner-overlay")))
    assert overlay.is_displayed()
    winner_text = overlay.text
    assert "Mia" in winner_text or "X" in winner_text


def test_noughts_individual_claimed_cell_is_disabled(live_server, browser):
    """A cell that has already been claimed cannot be clicked again."""
    browser.get(live_server)
    start_noughts_game(browser, "Ona", "Pat")

    noughts_click_cell(browser, 5, "X")
    wait_for_turn_count(browser, 1)

    cell = browser.find_element(By.CSS_SELECTOR, "[data-board-index='5']")
    assert cell.get_attribute("disabled") is not None


def test_noughts_individual_cancel_overlay_leaves_cell_unclaimed(live_server, browser):
    """Cancelling the mark overlay leaves the cell unclaimed."""
    browser.get(live_server)
    start_noughts_game(browser, "Ray", "Sue")

    board = browser.find_element(By.ID, "noughts-dashboard")
    board.find_element(By.CSS_SELECTOR, "[data-board-index='6']").click()
    chooser = _wait(browser).until(ec.visibility_of_element_located((By.ID, "noughts-mark-overlay")))
    cancel_btn = chooser.find_element(By.ID, "noughts-mark-cancel")
    cancel_btn.click()

    _wait(browser).until(ec.invisibility_of_element_located((By.ID, "noughts-mark-overlay")))
    cell = browser.find_element(By.CSS_SELECTOR, "[data-board-index='6']")
    assert "is-marked" not in (cell.get_attribute("class") or "")


def test_noughts_individual_quit_returns_to_setup(live_server, browser):
    """Quitting an active Noughts game returns to the setup screen."""
    browser.get(live_server)
    start_noughts_game(browser, "Tom", "Uma")

    browser.execute_script("window.confirm = function () { return true; };")
    browser.find_element(By.ID, "quit-game").click()

    _wait(browser).until(lambda d: not d.find_element(By.ID, "live-panel").is_displayed())
    assert browser.find_element(By.ID, "setup-panel").is_displayed()
    assert browser.find_element(By.ID, "message").text.strip() == ""


# ---------------------------------------------------------------------------
# Noughts and Crosses – team play
# ---------------------------------------------------------------------------

def test_noughts_team_x_o_pills_show_team_names_with_initials(live_server, browser):
    """In team mode the X/O pills show 'Team A (V & X)' style initials labels.

    Auto-balance with add-order [Vera, Walt, Xena, Yuki] yields:
    Team A: Vera, Xena  Team B: Walt, Yuki
    """
    browser.get(live_server)
    start_noughts_team_game(browser, ["Vera", "Walt"], ["Xena", "Yuki"])

    dashboard = browser.find_element(By.ID, "noughts-dashboard")
    pills = dashboard.find_elements(By.CSS_SELECTOR, ".noughts-side-pill")
    pill_text = " ".join(p.text for p in pills)
    assert "Team A" in pill_text
    assert "Team B" in pill_text
    # Initials in parentheses should be present (Team A: V & X, Team B: W & Y)
    assert "(" in pill_text
    assert "V" in pill_text or "X" in pill_text


def test_noughts_team_cell_can_be_claimed_by_team(live_server, browser):
    """A team member can claim a cell; the cell shows the team's marker.

    Auto-balance with [Zara, Andy, Beth, Cole] → Team A: Zara, Beth; Team B: Andy, Cole.
    First turn belongs to Zara (Team A / X).
    """
    browser.get(live_server)
    start_noughts_team_game(browser, ["Zara", "Andy"], ["Beth", "Cole"])

    noughts_click_cell(browser, 0, "X")
    wait_for_turn_count(browser, 1)

    cell = browser.find_element(By.CSS_SELECTOR, "[data-board-index='0']")
    assert "is-marked" in cell.get_attribute("class")


def test_noughts_team_undo_restores_cell(live_server, browser):
    """Undo in team mode un-claims the cell and the board label is preserved.

    Auto-balance with [Dean, Ella, Fred, Gwen] → Team A: Dean, Fred; Team B: Ella, Gwen.
    First turn: Dean (Team A / X).
    """
    browser.get(live_server)
    start_noughts_team_game(browser, ["Dean", "Ella"], ["Fred", "Gwen"])

    board = browser.find_element(By.ID, "noughts-dashboard")
    first_cell = board.find_elements(By.CSS_SELECTOR, "[data-board-index]")[0]
    original_label = first_cell.find_element(By.CSS_SELECTOR, ".noughts-cell-label").text.strip()

    noughts_click_cell(browser, 0, "X")
    wait_for_turn_count(browser, 1)

    browser.find_element(By.ID, "cricket-undo-turn").click()

    _wait(browser).until(lambda d: "is-marked" not in d.find_element(By.CSS_SELECTOR, "[data-board-index='0']").get_attribute("class"))
    restored_label = browser.find_element(By.CSS_SELECTOR, "[data-board-index='0'] .noughts-cell-label").text.strip()
    assert restored_label == original_label
    assert browser.find_element(By.ID, "message").text.strip() == ""


def test_noughts_team_winning_line_shows_winner_overlay(live_server, browser):
    """Team X completing a three-in-a-row triggers the winner overlay.

    Auto-balance with [Hugo, Iris, Jack, Kate] → Team A: Hugo, Jack; Team B: Iris, Kate.
    Interleaved order: Hugo(X), Iris(O), Jack(X), Kate(O).
    Hugo and Jack play X; Iris plays O for the blocking turns.
    """
    browser.get(live_server)
    start_noughts_team_game(browser, ["Hugo", "Iris"], ["Jack", "Kate"])

    noughts_click_cell(browser, 0, "X")
    wait_for_turn_count(browser, 1)
    noughts_click_cell(browser, 3, "O")
    wait_for_turn_count(browser, 2)
    noughts_click_cell(browser, 1, "X")
    wait_for_turn_count(browser, 3)
    noughts_click_cell(browser, 4, "O")
    wait_for_turn_count(browser, 4)
    noughts_click_cell(browser, 2, "X")

    overlay = _wait(browser).until(ec.visibility_of_element_located((By.ID, "winner-overlay")))
    assert overlay.is_displayed()
    winner_text = overlay.text
    assert "Team A" in winner_text
    assert "(" in winner_text and ")" in winner_text


def test_noughts_team_quit_returns_to_setup(live_server, browser):
    """Quitting a team Noughts game returns to the setup screen."""
    browser.get(live_server)
    start_noughts_team_game(browser, ["Liam", "Maya"], ["Noel", "Orla"])

    browser.execute_script("window.confirm = function () { return true; };")
    browser.find_element(By.ID, "quit-game").click()

    _wait(browser).until(lambda d: not d.find_element(By.ID, "live-panel").is_displayed())
    assert browser.find_element(By.ID, "setup-panel").is_displayed()
    assert browser.find_element(By.ID, "message").text.strip() == ""
