import Page, { generateMetadata as base, generateStaticParams } from "@/app/_site/blog/[series]/page";

export const generateMetadata = base;
export { generateStaticParams };
export const dynamicParams = false;
export default Page;
