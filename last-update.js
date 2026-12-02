/**
 * Affiche la date du dernier commit de la branche par défaut du dépôt.
 * La date est commune aux quatre pages et localisée en français ou en anglais.
 * En cas d'indisponibilité de GitHub, le tiret initial est conservé.
 */
(async function () {
    "use strict";

    const element = document.getElementById("last-update");
    if (!element) return;

    const repository = "abd8989/offre-service-numerique";
    const language = document.documentElement.lang || "fr";

    try {
        const response = await fetch(
            `https://api.github.com/repos/${repository}/commits?per_page=1`,
            { headers: { Accept: "application/vnd.github+json" } }
        );

        if (!response.ok) {
            throw new Error(`GitHub API: HTTP ${response.status}`);
        }

        const commits = await response.json();
        const value = commits?.[0]?.commit?.committer?.date;
        if (!value) throw new Error("Missing commit date");

        const date = new Date(value);
        if (!Number.isFinite(date.getTime())) {
            throw new Error("Invalid commit date");
        }

        element.dateTime = date.toISOString();
        element.textContent = date.toLocaleDateString(
            language.toLowerCase().startsWith("fr") ? "fr-FR" : "en-US",
            {
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "Europe/Paris"
            }
        );
    } catch (error) {
        console.warn("Last update:", error);
    }
})();
