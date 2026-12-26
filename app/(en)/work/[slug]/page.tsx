import { work } from "@/lib/pages";

const { params, meta, Page } = work("en");
export const generateStaticParams = params;
export const generateMetadata = meta;
export default Page;
