import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"

// pages with their own list or card layout: no sidebar of backlinks and recent writing
const standalonePages = ["Publications", "Projects"]
const isStandalone = (slug?: string) => standalonePages.includes(slug ?? "")

// Sidebar explorer: Research Blog is a plain link to the blog page, without a dropdown of its
// posts. filterFn is sent to the browser as text, so it can't use anything defined outside it.
const explorer = Component.Explorer({
  filterFn: (node) =>
    node.slugSegment !== "tags" && !(!node.isFolder && node.slug.startsWith("Research-Blog/")),
})

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [],
  afterBody: [],
  footer: Component.Footer({
    links: {
      GitHub: "https://github.com/leonackermann",
      LinkedIn: "https://www.linkedin.com/in/leonackermann/",
      "Google Scholar": "https://scholar.google.com/citations?user=0Y1Koq8AAAAJ",
      // link to the contact page instead of a mailto: link, so the address isn't in the page source
      Contact: "/Contact-Me",
    },
  }),
}

// components for pages that display a single page (e.g. a single note)
export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    Component.ConditionalRender({
      component: Component.Breadcrumbs(),
      condition: (page) => page.fileData.slug !== "index",
    }),
    Component.ArticleTitle(),
    // date and reading time only make sense on posts, not on top-level pages like Home or CV
    Component.ConditionalRender({
      component: Component.ContentMeta(),
      condition: (page) => page.fileData.slug?.includes("/") ?? false,
    }),
    Component.TagList(),
  ],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Flex({
      components: [
        {
          Component: Component.Search(),
          grow: true,
        },
        { Component: Component.Darkmode() },
        { Component: Component.ReaderMode() },
      ],
    }),
    explorer,
  ],
  right: [
    Component.DesktopOnly(Component.TableOfContents()),
    Component.ConditionalRender({
      component: Component.Backlinks(),
      condition: (page) => !isStandalone(page.fileData.slug),
    }),
    Component.ConditionalRender({
      component: Component.RecentNotes({
        title: "Recent writing",
        limit: 5,
        showTags: false,
        filter: (f) =>
          (f.slug?.startsWith("Research-Blog/") ?? false) && !f.slug?.endsWith("/index"),
      }),
      condition: (page) => !isStandalone(page.fileData.slug),
    }),
  ],
}

// components for pages that display lists of pages  (e.g. tags or folders)
export const defaultListPageLayout: PageLayout = {
  beforeBody: [Component.Breadcrumbs(), Component.ArticleTitle()],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Flex({
      components: [
        {
          Component: Component.Search(),
          grow: true,
        },
        { Component: Component.Darkmode() },
      ],
    }),
    explorer,
  ],
  right: [],
}
