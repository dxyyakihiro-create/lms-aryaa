import { itemHandlers } from "../../../../lib/crud";
import { Guru } from "../../../../models";

const h = itemHandlers(Guru);
export const PUT = h.PUT;
export const DELETE = h.DELETE;
