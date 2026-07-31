import type { ServiceName } from "./service-name.type.js";
import type { ServiceState } from "./service-state.type.js";

export type ServiceStatuses = Record<ServiceName, ServiceState>;
