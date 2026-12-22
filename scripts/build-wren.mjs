import { build } from "vite";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { wrenRoutes } from "./wren-routes.mjs";
import { siteUrl } from "./route-meta.mjs";

// The energy app has its own page layout and styles, separate from /apps/wren/.
export async function buildWren(distDir) {
  const base = "assets/wren-energy";
  const outDir = join(distDir, base);
  const client = await build({build:{
    outDir, emptyOutDir:false, copyPublicDir:false, assetsDir:"",
    rollupOptions:{input:"src/wren-energy/client.tsx"}
  }});
  const script = client.output.find(chunk=>chunk.type==="chunk" && chunk.isEntry);
  const css = client.output.find(chunk=>chunk.fileName.endsWith(".css"));
  if (!script || !css) throw new Error("Missing Wren client assets");
  await build({build:{
    ssr:"src/wren-energy/render.tsx", outDir:".ssr-dist/wren-energy", copyPublicDir:false
  }});
  const {render} = await import("../.ssr-dist/wren-energy/render.js");
  for (const route of wrenRoutes) {
    const dir = join(distDir, route.path);
    await mkdir(dir,{recursive:true});
    const html = render(route,siteUrl,"/"+base+"/"+script.fileName,"/"+base+"/"+css.fileName);
    await writeFile(join(dir, "index.html"),html,{flag:"wx"});
  }
}
