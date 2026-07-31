import { simulationConfig } from "../config/simulation-config.js";
const randomDelay = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const shouldFail = () => {
    const forcedError = simulationConfig.forcePromotionsError;
    const randomError = simulationConfig.randomFailuresEnabled &&
        Math.random() < simulationConfig.promotionFailureProbability;
    return forcedError || randomError;
};
export const fetchPromotions = () => new Promise((resolve, reject) => {
    window.setTimeout(() => {
        if (shouldFail()) {
            reject(new Error("Promotions service simulated error"));
            return;
        }
        resolve([
            {
                id: "week-premiere",
                title: {
                    es: "Estreno de la semana",
                    en: "Premiere of the week"
                },
                message: {
                    es: "2x1 en funciones seleccionadas antes de las 6 PM.",
                    en: "2-for-1 on selected screenings before 6 PM."
                }
            },
            {
                id: "coming-soon",
                title: {
                    es: "Próximamente",
                    en: "Coming soon"
                },
                message: {
                    es: "Nuevas funciones especiales llegan a Cinema Prisma.",
                    en: "New special screenings are coming to Cinema Prisma."
                }
            }
        ]);
    }, randomDelay(300, 900));
});
