import type { ServiceName } from "./service-name.type.js";

export interface ControlledServiceError {
  service: ServiceName;
  message: string;
}
