import { itemHandlers } from "../../../../lib/crud";
import { Mapel } from "../../../../models";

const h = itemHandlers(Mapel);
export const PUT = h.PUT;
export const DELETE = h.DELETE;