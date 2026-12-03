import { listHandlers } from "../../../lib/crud";
import { Guru } from "../../../models";

const h = listHandlers(Guru);
export const GET = h.GET;
export const POST = h.POST;
