import { itemHandlers } from "../../../../lib/crud";
import { Pengumuman } from "../../../../models";

const h = itemHandlers(Pengumuman);
export const PUT = h.PUT;
export const DELETE = h.DELETE;
