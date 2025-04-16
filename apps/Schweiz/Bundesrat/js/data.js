/**
 * data.js
 * Contains all data for the Bundesrat Matching Game
 */

/**
 * Complete information about all Bundesräte
 * @type {Array}
 */
export const bundesraete = [
    {
        id: 1,
        name: "Martin Pfister",
        partei: "Mitte",
        departement: "VBS",
        departementInfo: "Verteidigung, Bevölkerungsschutz und Sport",
        bildSrc: "img/240x240_martinpfister.jpg",
        altText: "Martin Pfister"
    },
    {
        id: 2,
        name: "Albert Rösti",
        partei: "SVP",
        departement: "UVEK",
        departementInfo: "Umwelt, Verkehr, Energie und Kommunikation",
        bildSrc: "img/240x240_albertroesti.jpg",
        altText: "Albert Roesti"
    },
    {
        id: 3,
        name: "Elisabeth Baume-Schneider",
        partei: "SP",
        departement: "EDI",
        departementInfo: "Eidg. Departement des Innern",
        bildSrc: "img/240x240_elisabethbaumeschneider.jpg",
        altText: "Elisabeth Baumeschneider"
    },
    {
        id: 4, 
        name: "Ignazio Cassis",
        partei: "FDP",
        departement: "EDA",
        departementInfo: "Eidg. Departement für auswärtige Angelegenheiten",
        bildSrc: "img/240x240_ignaziocassis.jpg",
        altText: "Ignazio Cassis"
    },
    {
        id: 5,
        name: "Guy Parmelin",
        partei: "SVP",
        departement: "WBF",
        departementInfo: "Wirtschaft, Bildung und Forschung",
        bildSrc: "img/240x240_guyparmelin.jpg",
        altText: "Guy Parmelin"
    },
    {
        id: 6,
        name: "Karin Keller-Sutter",
        partei: "FDP",
        departement: "EFD",
        departementInfo: "Eidg. Finanzdepartement",
        bildSrc: "img/240x240_karinkellersutter.jpg",
        altText: "Karin Keller-Sutter"
    },
    {
        id: 7,
        name: "Beat Jans",
        partei: "SP",
        departement: "EJPD",
        departementInfo: "Eidg. Justiz- und Polizeidepartement",
        bildSrc: "img/240x240_beatjans.jpg",
        altText: "Beat Jans"
    }
];

/**
 * List of political parties for the game
 * @type {Array}
 */
export const parties = ["SVP", "FDP", "Mitte", "SP", "GLP", "Grüne"];

/**
 * Game phases configuration
 * @type {Object}
 */
export const phases = {
    phase1: {
        title: "Ordne die Bilder den Namen zu",
        instructions: "Ziehe die Bilder auf die Karten mit den passenden Namen."
    },
    phase2: {
        title: "Ordne die richtigen Parteien zu",
        instructions: "Ziehe die Parteibezeichnungen auf die passenden Karten."
    },
    phase3: {
        title: "Ordne die Departemente zu",
        instructions: "Ziehe die Departementsbezeichnungen auf die passenden Karten."
    }
};

/**
 * Success messages for each phase
 * @type {Object}
 */
export const successMessages = {
  //  phase1: "Perfekt! Alle Bilder wurden richtig zugeordnet!",
  //  phase2: "Gratulation! Alle Parteien wurden richtig zugeordnet!",
  //  phase3: "Hervorragend! Alle Departemente wurden richtig zugeordnet!"
};