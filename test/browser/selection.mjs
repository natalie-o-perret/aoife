import assert from "node:assert/strict";
import { expect } from "playwright/test";

export async function selection(page, scenario) {
  await page.waitForFunction(() => window.meridianReady);
  const form = page.locator("#primary-form");
  if (!(await page.evaluate(() => CSS.supports("appearance", "base-select")))) {
    const picker = form.getByRole("combobox", {
      name: "Primary owner",
      exact: true,
    });
    await picker.click();
    const popup = page.getByRole("listbox", { name: "Options", exact: true });
    await expect(popup).toBeVisible();
    await expect(picker).toBeFocused();
    await popup.getByRole("option", { name: "Blair", exact: true }).click();
    await expect(picker).toHaveValue("two");
    await expect(popup).toHaveCount(0);
    assert.equal(
      await form.evaluate((node) => new FormData(node).get("primary-owner")),
      "two",
    );
    await picker.click();
    await picker.press("Home");
    await picker.press("Escape");
    await expect(picker).toHaveValue("two");
    await expect(picker).toBeFocused();
    await picker.click();
    await picker.press("Home");
    await picker.press("Enter");
    await expect(picker).toHaveValue("");
    await picker.selectOption("one");
    await picker.click();
    await picker.press("b");
    await picker.press("Enter");
    await expect(picker).toHaveValue("two");
    await picker.selectOption("one");
    await picker.press("Alt+ArrowUp");
    await expect(popup).toHaveCount(0);
    await form.evaluate((node) => {
      const fixture = document.createElement("form");
      fixture.id = "fallback-form";
      fixture.setAttribute("aria-label", "Fallback form");
      fixture.innerHTML =
        '<select name="choice" aria-label="Fallback choice" required><option value="">Choose one</option><option value="same">First</option><option value="same">Second</option><optgroup label="Locked" disabled><option value="locked">Unavailable</option></optgroup><option value="hidden" hidden>Hidden</option><option value="literal"></option></select>';
      fixture.querySelector('option[value="literal"]').textContent =
        "<b>Literal</b>";
      node.closest(".meridian-ui").append(fixture);
    });
    const choice = page.getByRole("combobox", {
      name: "Fallback choice",
      exact: true,
    });
    await expect(choice).toHaveAttribute("aria-expanded", "false");
    assert.equal(await choice.evaluate((node) => node.checkValidity()), false);
    await choice.click();
    await expect(
      popup.getByRole("option", { name: /Unavailable/ }),
    ).toHaveAttribute("aria-disabled", "true");
    await expect(
      popup.getByRole("option", { name: "Hidden", exact: true }),
    ).toHaveCount(0);
    await expect(
      popup.getByRole("option", { name: "<b>Literal</b>", exact: true }),
    ).toBeVisible();
    await expect(popup.locator("b")).toHaveCount(0);
    await choice.press("End");
    await choice.press("ArrowUp");
    await choice.press("Enter");
    assert.equal(await choice.evaluate((node) => node.selectedIndex), 2);
    assert.equal(
      await choice.evaluate((node) => new FormData(node.form).get("choice")),
      "same",
    );
    assert.equal(await choice.evaluate((node) => node.checkValidity()), true);
    await choice.evaluate((node) => {
      for (let index = 0; index < 40; index++)
        node.add(new Option(`Item ${index}`, `long-${index}`));
    });
    await choice.selectOption("long-39");
    await choice.click();
    await expect(popup.getByRole("option").last()).toHaveAttribute(
      "aria-selected",
      "true",
    );
    assert.equal(await popup.evaluate((node) => node.scrollTop > 0), true);
    await choice.evaluate((node) => node.form.reset());
    await expect(choice).toHaveValue("");
    await expect(popup.getByRole("option").first()).toHaveAttribute(
      "aria-selected",
      "true",
    );
    assert.equal(await choice.evaluate((node) => node.checkValidity()), false);
    await choice.evaluate((node) => {
      const parent = document.createElement("div");
      parent.id = "fallback-parent";
      parent.setAttribute("popover", "auto");
      parent.innerHTML =
        '<select id="nested-choice" aria-label="Nested choice"><option value="a">Alpha</option><option value="b">Beta</option></select>';
      node.form.append(parent);
      parent.showPopover();
    });
    const nested = page.locator("#nested-choice");
    await expect(nested).toHaveAttribute("aria-expanded", "false");
    await nested.click();
    await popup.getByRole("option", { name: "Beta", exact: true }).click();
    await expect(nested).toHaveValue("b");
    assert.equal(
      await page
        .locator("#fallback-parent")
        .evaluate((node) => node.matches(":popover-open")),
      true,
    );
    await nested.click();
    await page
      .locator("#fallback-parent")
      .evaluate((node) => node.hidePopover());
    await expect(popup).toHaveCount(0);
    await expect(nested).toHaveAttribute("aria-expanded", "false");
    await page.locator("#fallback-form").evaluate((node) => node.remove());
    await expect(popup).toHaveCount(0);
    await form.evaluate((node) => {
      const frame = document.createElement("iframe");
      frame.title = "Embedded selection";
      frame.src = location.href;
      node.closest(".meridian-ui").append(frame);
    });
    const embeddedPicker = page
      .frameLocator('iframe[title="Embedded selection"]')
      .locator("#primary-form")
      .getByRole("combobox", { name: "Primary owner", exact: true });
    await expect(embeddedPicker).toHaveAttribute("aria-expanded", "false");
    await picker.click();
    await embeddedPicker.click();
    await expect(embeddedPicker).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(embeddedPicker).toHaveValue("two");
    await picker.click();
    await embeddedPicker.evaluate((node) => node.click());
    await expect(embeddedPicker).toBeFocused();
    await page.keyboard.press("Escape");
    await page
      .locator('iframe[title="Embedded selection"]')
      .evaluate((node) => node.remove());
  }
  await form.locator(".meridian-select-button").evaluate((group) => {
    window.selectionAnimations = [];
    group.addEventListener("change", (event) => {
      if (event.target.checked)
        window.selectionAnimations.push(
          event.target.nextElementSibling.getAnimations().length,
        );
    });
    group.querySelector('input[value="list"]').click();
    group.querySelector('input[value="grid"]').click();
  });
  await expect(
    form.getByRole("checkbox", { name: "List", exact: true }),
  ).not.toBeChecked();
  await expect(
    form.getByRole("checkbox", { name: "Grid", exact: true }),
  ).toBeChecked();
  await form.getByText("List", { exact: true }).click();
  const animations = await page.evaluate(() => window.selectionAnimations);
  assert.ok(animations.length > 0);
  assert.ok(
    animations.every((count) =>
      scenario.motion === "reduce" ? count === 0 : count > 0,
    ),
    "SelectButton changes animate unless motion is reduced",
  );
  await form
    .getByRole("listbox", { name: "Owners", exact: true })
    .selectOption(["one", "two"]);
  assert.deepEqual(
    await form.evaluate((el) => new FormData(el).getAll("owners")),
    ["one", "two"],
  );
  await expect(
    form.getByRole("checkbox", { name: "List", exact: true }),
  ).toBeChecked();
  const precise = form.getByRole("radiogroup", {
    name: "Precise quality",
    exact: true,
  });
  const half = precise.getByRole("radio", { name: "2.5 stars", exact: true });
  await expect(half).toBeChecked();
  await half.focus();
  await half.press(scenario.direction === "rtl" ? "ArrowLeft" : "ArrowRight");
  await expect(
    precise.getByRole("radio", { name: "3 stars", exact: true }),
  ).toBeChecked();
  assert.equal(
    await form.evaluate((el) => new FormData(el).get("primary-precise-rating")),
    "3",
  );
  await precise
    .getByRole("button", { name: "Clear rating", exact: true })
    .click();
  await expect(precise.locator("input:checked")).toHaveCount(0);
  assert.equal(
    await form.evaluate((el) => new FormData(el).has("primary-precise-rating")),
    false,
  );
  await precise.locator(".meridian-rating-zero").click();
  await expect(
    precise.getByRole("radio", { name: "0 stars", exact: true }),
  ).toBeChecked();
  assert.equal(
    await form.evaluate((el) => new FormData(el).get("primary-precise-rating")),
    "0",
  );
  const quality = form.getByRole("radiogroup", {
    name: "Quality",
    exact: true,
  });
  const star = quality.getByRole("radio", { name: "3 stars", exact: true });
  await star.focus();
  await star.press(scenario.direction === "rtl" ? "ArrowLeft" : "ArrowRight");
  await expect(
    quality.getByRole("radio", { name: "4 stars", exact: true }),
  ).toBeChecked();
  await page.keyboard.press(
    scenario.direction === "rtl" ? "ArrowRight" : "ArrowLeft",
  );
  await expect(star).toBeChecked();
  await star.press("End");
  await expect(
    quality.getByRole("radio", { name: "5 stars", exact: true }),
  ).toBeChecked();
  await page.keyboard.press("Home");
  await expect(
    quality.getByRole("radio", { name: "1 star", exact: true }),
  ).toBeChecked();
  // Sliding over the stars picks the one under the pointer, even when they wrap.
  const choices = quality.locator(".meridian-rating-choice");
  await quality.scrollIntoViewIfNeeded();
  const from = await choices.nth(0).boundingBox();
  const to = await choices.nth(3).boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, {
    steps: 8,
  });
  await page.mouse.up();
  await expect(
    quality.getByRole("radio", { name: "4 stars", exact: true }),
  ).toBeChecked();
  const otp = form.getByLabel("Verification code", { exact: true });
  await otp.fill("001234");
  assert.equal(await otp.evaluate((el) => el.checkValidity()), true);
  await otp.fill("abcdef");
  assert.equal(await otp.evaluate((el) => el.checkValidity()), false);
  await otp.fill("001234");
  const tags = form.getByRole("textbox", { name: "Labels", exact: true });
  await tags.fill("é <项目>");
  await tags.press("Enter");
  await expect(
    form.getByRole("button", { name: "Remove é <项目>", exact: true }),
  ).toBeVisible();
  await tags.fill("é <项目>");
  await tags.press("Enter");
  assert.equal(
    await form
      .getByRole("button", { name: "Remove é <项目>", exact: true })
      .count(),
    1,
  );
  await tags.fill("Two");
  await tags.press("Enter");
  await tags.press("Backspace");
  await expect(
    form.getByRole("button", { name: "Remove Two", exact: true }),
  ).toHaveCount(0);
  await form
    .getByRole("button", { name: "Remove Initial", exact: true })
    .click();
  await expect(tags).toBeFocused();
  await expect(
    form.getByRole("button", { name: "Remove Initial", exact: true }),
  ).toHaveCount(0);
  await tags.fill("Uncommitted");
  assert.deepEqual(
    await form.evaluate((el) => new FormData(el).getAll("labels")),
    ["é <项目>", "Uncommitted"],
  );
  await form
    .getByRole("searchbox", { name: "Search Primary owner", exact: true })
    .fill("Blair");
  const owner = form.getByRole("combobox", {
    name: "Primary owner",
    exact: true,
  });
  await expect(owner).toHaveValue("one");
  assert.equal(
    await form.evaluate((el) => new FormData(el).get("primary-owner")),
    "one",
  );
  await owner.selectOption("two");
  await form
    .getByRole("searchbox", { name: "Search Primary owner", exact: true })
    .fill("missing");
  await expect(owner).toHaveValue("two");
  await form
    .getByLabel("Project: level 1", { exact: true })
    .selectOption("team");
  await form
    .getByLabel("Project: level 2", { exact: true })
    .selectOption("project");
  await expect
    .poll(() => form.evaluate((el) => new FormData(el).get("project")))
    .toBe("project");
  await form
    .getByLabel("Project: level 1", { exact: true })
    .selectOption("standalone");
  await expect(
    form.getByLabel("Project: level 2", { exact: true }),
  ).toHaveCount(0);
  const start = form.getByLabel("Start date", { exact: true });
  const end = form.getByLabel("End date", { exact: true });
  await start.fill("2026-11-01");
  assert.equal(await start.evaluate((el) => el.checkValidity()), false);
  await start.fill("2026-10-01");
  await end.fill("2026-10-20");
  const knob = form.getByRole("slider", { name: "Volume", exact: true });
  await knob.focus();
  await knob.press("Home");
  await expect(knob).toHaveValue("0");
  await knob.press("End");
  await expect(knob).toHaveValue("100");
  await knob.press("ArrowDown");
  await expect(knob).toHaveValue("95");
  await knob.scrollIntoViewIfNeeded();
  const box = await knob.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + 2);
  await expect(knob).toHaveValue("50");
  const mask = form.getByLabel("Telephone mask", { exact: true });
  await mask.pressSequentially("ab1234567");
  await expect(mask).toHaveValue("123 456");
  const letters = form.getByLabel("Letters only", { exact: true });
  await letters.fill("Éire 中文");
  assert.equal(await letters.evaluate((el) => el.checkValidity()), true);
  await letters.fill("123");
  assert.equal(await letters.evaluate((el) => el.checkValidity()), false);
  await letters.fill("Éire");
  const lower = form.getByRole("slider", { name: "Minimum: 20", exact: true });
  await lower.focus();
  await lower.press("End");
  await expect(
    form.getByRole("slider", { name: "Minimum: 80", exact: true }),
  ).toHaveValue("80");
  assert.deepEqual(
    await form.evaluate((el) =>
      [...el.elements]
        .filter((control) => !control.checkValidity())
        .map((control) => ({
          name: control.name,
          value: control.value,
          message: control.validationMessage,
        })),
    ),
    [],
  );
  await form
    .getByRole("button", { name: "Submit selections", exact: true })
    .click();
  await expect(page.locator("#primary-submitted")).toHaveText("Submissions: 1");
  await expect(
    page
      .locator("#secondary-form")
      .getByRole("slider", { name: "Volume", exact: true }),
  ).toHaveValue("35");
  await form
    .getByRole("switch", { name: "Disable fields", exact: true })
    .check();
  await expect(knob).toBeDisabled();
  await expect(tags).toBeDisabled();
  assert.equal(
    await form.evaluate((el) => new FormData(el).has("volume")),
    false,
  );
  await form
    .getByRole("switch", { name: "Disable fields", exact: true })
    .uncheck();
}
