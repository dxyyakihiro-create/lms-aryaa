import { listHandlers } from "../../../lib/crud";
import { Mapel } from "../../../models";

const h = listHandlers(Mapel);
export const GET = h.GET;
export const POST = h.POST;