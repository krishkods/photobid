export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/dashboard/",
          "/settings/",
          "/admin/",
        ],
      },
    ],
    sitemap: "https://photobid.space/sitemap.xml",
    host: "https://photobid.space",
  };
}