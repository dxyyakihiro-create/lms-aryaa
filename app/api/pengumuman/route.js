import { listHandlers } from "../../../lib/crud";
import { Pengumuman } from "../../../models";

const h = listHandlers(Pengumuman);
export const GET = h.GET;
export const POST = h.POST;
