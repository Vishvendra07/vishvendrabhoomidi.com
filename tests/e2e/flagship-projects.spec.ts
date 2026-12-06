import {expect, test} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {getProjects} from "../../src/lib/content";

const flagships = getProjects().filter((project) => project.collection === "flagship");

test("a role link prioritizes relevant work and browser history restores the selection", async ({page}) => {
  await page.goto("/work?role=backend#flagships");
  const shelf = page.locator("#flagships .flagship-shelf-item");
  await expect(shelf).toHaveCount(5);
  await expect(shelf.first().getByRole("heading")).toHaveText("RelayGrid");
  await page.getByRole("navigation", {name:"Prioritize flagships by role"}).getByRole("link", {name:"Full-Stack"}).click();
  await expect(shelf.first().getByRole("heading")).toHaveText("IncidentDesk");
  await page.goBack();
  await expect(shelf.first().getByRole("heading")).toHaveText("RelayGrid");
  await expect(page.locator(".collection-row")).toHaveCount(20);
});

test("all five static case studies expose observed evidence, a walkthrough, and released source", async ({page}) => {
  expect(flagships).toHaveLength(5);
  for (const project of flagships) {
    const response = await page.goto(`/work/${project.slug}`);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toContainText(project.title);
    await expect(page.getByRole("heading", {name:"Inspect the evidence"})).toBeVisible();
    await expect(page.getByRole("link", {name:/View tagged release/})).toHaveAttribute("href", /github\.com\/Vishvendra07\/[^/]+\/releases\/tag\//);
    await expect(page.locator("video")).toHaveAttribute("aria-describedby", "flagship-recording-caption");
    await expect(page.locator("video source")).toHaveAttribute("src", `/media/flagships/${project.slug}/walkthrough.webm`);
    const media = await page.request.get(`/media/flagships/${project.slug}/walkthrough.webm`);
    expect(media.status()).toBe(200);
    expect((await media.body()).subarray(0, 4).toString("hex")).toBe("1a45dfa3");
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", `https://vishvendrabhoomidi.com/work/${project.slug}`);
  }
});

test("the homepage keeps Kaarya first and exposes four flagship entry points", async ({page}) => {
  await page.goto("/");
  const work = page.locator(".work-section");
  await expect(work.getByRole("heading", {level:3}).first()).toContainText("Kaarya AI");
  await expect(work.locator(".project-card")).toHaveCount(4);
  await expect(work.getByRole("link", {name:"Explore all five flagships"})).toHaveAttribute("href","/work#flagships");
});

test("command search finds the new case studies and the hosted recording plays", async ({page}) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");
  const search = page.getByRole("dialog");
  for (const project of flagships) {
    await search.getByRole("textbox", {name:"Search pages and writing"}).fill(project.title);
    await expect(search.getByRole("link", {name:new RegExp(project.title, "i")})).toHaveAttribute("href", `/work/${project.slug}`);
  }
  await search.getByRole("textbox", {name:"Search pages and writing"}).fill("IncidentDesk");
  await search.getByRole("link", {name:/IncidentDesk/}).click();
  const player = page.locator("video");
  await player.evaluate(async (node: HTMLVideoElement) => {
    node.muted = true;
    await node.play();
  });
  await expect.poll(() => player.evaluate((node: HTMLVideoElement) => node.currentTime)).toBeGreaterThan(0);
});

test("home, work, Kaarya and flagship layouts fit both themes at three breakpoints", async ({page}) => {
  test.setTimeout(90000);
  for (const theme of ["dark", "light"] as const) {
    await page.emulateMedia({colorScheme:theme,reducedMotion:"reduce"});
    for (const width of [360,768,1440]) {
      await page.setViewportSize({width,height:900});
      for (const route of ["/","/work","/work/kaarya-ai",...flagships.map(project=>`/work/${project.slug}`)]) {
        await page.goto(route);
        await page.evaluate(() => document.fonts.ready);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${route} ${width}px ${theme}`).toBe(true);
      }
    }
  }
});

test("flagship proof is keyboard readable with reduced motion at a narrow width", async ({page}) => {
  await page.emulateMedia({colorScheme:"light",reducedMotion:"reduce"});
  await page.setViewportSize({width:360,height:900});
  await page.goto("/work/relaygrid");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await expect(page.locator(".flagship-signal").first()).toHaveCSS("animation-name", "none");
  const partitions = page.getByText("Broker partitions",{exact:true}).first();
  await partitions.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("table", {name:"Broker partitions"}).getByRole("row")).toHaveCount(17);
  const a11y = await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
  expect(a11y.violations.map(violation => violation.id)).toEqual([]);
});
