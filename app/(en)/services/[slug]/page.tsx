import { service } from "@/lib/pages";

const { params, meta, Page } = service("en");
export const dynamicParams = false;
export const generateStaticParams = params;
export const generateMetadata = meta;
export default Page;
