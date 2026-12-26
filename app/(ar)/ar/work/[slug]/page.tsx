import { work } from "@/lib/pages";

const { params, meta, Page } = work("ar");
export const generateStaticParams = params;
export const generateMetadata = meta;
export default Page;
