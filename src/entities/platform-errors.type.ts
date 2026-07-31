import type { ControlledServiceError } from "./controlled-service-error.interface.js";
import type { ServiceName } from "./service-name.type.js";

export type PlatformErrors = Record<
  ServiceName,
  ControlledServiceError | null
>;
