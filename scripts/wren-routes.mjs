import { readFileSync } from "node:fs";
const content = JSON.parse(readFileSync(new URL("../content/wren-energy/pages.json", import.meta.url), "utf8"));
const {title, description, blogTitle, blogDescription, posts} = content;
export const wrenRoutes = [
  {path: "/wren-energy/", title, description},
  {path: "/wren-energy/blog/", title: blogTitle, description: blogDescription},
  ...posts.map(post => {
    if (!/^[a-z0-9-]+$/.test(post.slug)) throw new Error("Invalid Wren post slug");
    return {path: "/wren-energy/blog/"+post.slug+"/", title: post.title+" | Wren", description: post.description, date: post.date};
  })
];
