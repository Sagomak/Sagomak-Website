import Page, { generateMetadata as base, generateStaticParams } from "@/app/_site/blog/[series]/[slug]/page";
import { hiddenGen } from "@/lib/version-meta";

export const generateMetadata = hiddenGen(base);
export { generateStaticParams };
export const dynamicParams = false;
export default Page;
