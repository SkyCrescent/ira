"use client";
import { useEffect, useMemo, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
export default function PresenceChartsModal({
                                                isOpen,
                                                onClose,
                                                agents = [],
                                                pointages = [],
                                                requests = [],
                                                month,
                                                year,
                                            }) {
    const [search, setSearch] = useState("");

    const [selectedMonthValue, setSelectedMonthValue] = useState(`${year}-${String(month).padStart(2, "0")}`);

    const [selectedYear, selectedMonthNumber] = selectedMonthValue.split("-").map(Number);


    useEffect(() => {
        if (isOpen) {
            setSelectedMonthValue(
                `${year}-${String(month).padStart(2, "0")}`
            );
        }
    }, [isOpen, month, year]);



    const monthNames = [
        "Janvier", "Février", "Mars", "Avril",
        "Mai", "Juin", "Juillet", "Août",
        "Septembre", "Octobre", "Novembre", "Décembre"
    ];

    // Liste des mois disponibles
    const monthOptions = useMemo(() => {
        return [...new Set([
            `${year}-${String(month).padStart(2, "0")}`,
            ...pointages
                .map((p) => p.date_jour?.slice(0, 7))
                .filter(Boolean),
        ])].sort().reverse();
    }, [pointages, month, year]);

    if (!isOpen) return null;


    // Nombre de jours dans le mois
    const totalDays = new Date(
        selectedYear,
        selectedMonthNumber,
        0
    ).getDate();
    const days = Array.from(
        { length: totalDays },
        (_, index) => {
            const date = new Date(
                selectedYear,
                selectedMonthNumber  - 1,
                index + 1
            );

            return {
                date: index + 1,
                iso: `${selectedYear}-${String(selectedMonthNumber ).padStart(2, "0")}-${String(index + 1).padStart(2, "0")}`,
                day: date.getDay(),
            };
        }
    );

    const workingDays = days.filter(
        (day) => day.day !== 0 && day.day !== 6
    ).length;

    const today = new Date();
    const todayISO = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
    ].join("-");

    // Calcul des statistiques
    const chartData = agents
        .filter((agent) => {
            const name = `${agent.prenom || ""} ${agent.nom || ""}`.trim();
            return name.toLowerCase().includes(search.toLowerCase());
        })
        .map((agent) => {
            const agentId = agent.id ?? agent.id_agent;

            const agentPointages = pointages.filter(
                (p) =>
                    String(p.id_agent) === String(agentId) &&
                    p.date_jour?.startsWith(selectedMonthValue)
            );

            const firstDate = agentPointages.length
                ? agentPointages
                    .map((p) => p.date_jour)
                    .sort()[0]
                : null;

            let retardsAbsences = 0;

            days.forEach((day) => {
                // Exclure les week-ends
                if (day.day === 0 || day.day === 6) return;

                const attendance = agentPointages.find(
                    (p) => p.date_jour === day.iso
                );

                // Vérifier les permissions acceptées
                const permission = requests.find((r) => {
                    const accepted = [
                        "ACCEPTEE",
                        "APPROUVEE",
                        "VALIDEE",
                    ].includes(r.statut?.toUpperCase());

                    return (
                        String(r.id_agent) === String(agentId) &&
                        accepted &&
                        day.iso >= r.date_debut &&
                        day.iso <= r.date_fin
                    );
                });

                if (permission) return;

                if (attendance) {
                    const heure = attendance.heure_arrivee;

                    if (heure) {
                        const [hours, minutes] = String(heure)
                            .trim()
                            .split(":")
                            .map(Number);

                        const arrivalMinutes = hours * 60 + minutes;

                        if (
                            Number.isFinite(arrivalMinutes) &&
                            arrivalMinutes > 7 * 60
                        ) {
                            retardsAbsences++;
                        }
                    }

                    return;
                }

                // Ne pas compter les jours futurs
                if (day.iso > todayISO) return;

                // Ne pas compter avant le premier pointage
                if (firstDate && day.iso >= firstDate) {
                    retardsAbsences++;
                }
            });

            return {
                id: agentId,
                name: `${agent.prenom || ""} ${agent.nom || ""}`.trim(),
                totalDays,
                workingDays,
                retardsAbsences,
            };
        });

    const barsConfig = [
        {
            label: "Jours du mois",
            color: "bg-slate-500",
            value: "totalDays",
        },
        {
            label: "Jours ouvrables",
            color: "bg-emerald-500",
            value: "workingDays",
        },
        {
            label: "Retards + absences",
            color: "bg-red-500",
            value: "retardsAbsences",
        },
    ];




    const exportStatistiquesPDF = async () => {
        if (chartData.length === 0) {
            alert("Aucune statistique à exporter.");
            return;
        }

        try {
            const doc = new jsPDF({
                orientation: "landscape",
                unit: "mm",
                format: "a4",
            });

            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();

            const black = [23, 23, 23];
            const gray = [110, 110, 110];

            // Chargement du logo
            const responseLogo = await fetch("../IRA.png");

            if (!responseLogo.ok) {
                throw new Error("Impossible de charger le logo.");
            }

            const logoBlob = await responseLogo.blob();

            const logoData = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(logoBlob);
            });

            // Logo à gauche
            doc.addImage(logoData, "PNG", 14, 10, 32, 34);

            // En-tête centré
            doc.setFont("helvetica", "bold");
            doc.setFontSize(20);
            doc.setTextColor(...black);

            doc.text(
                "GESTION DU PERSONNEL",
                pageWidth / 2,
                19,
                { align: "center" }
            );

            doc.setFont("helvetica", "normal");
            doc.setFontSize(12);
            doc.setTextColor(...gray);

            doc.text(
                "STATISTIQUES DES PRÉSENCES",
                pageWidth / 2,
                27,
                { align: "center" }
            );

            doc.setFontSize(10);

            const monthLabel =
                `${monthNames[selectedMonthNumber - 1]} ${selectedYear}`;

            doc.text(
                `Période : ${monthLabel}`,
                pageWidth / 2,
                35,
                { align: "center" }
            );

            doc.setFontSize(9);

            doc.text(
                `Nombre d'agents : ${chartData.length}`,
                pageWidth / 2,
                41,
                { align: "center" }
            );

            doc.text(
                `Date d'édition : ${new Date().toLocaleDateString("fr-FR")}`,
                pageWidth / 2,
                46,
                { align: "center" }
            );

            // Données du tableau
            const rows = chartData.map((agent) => [
                agent.name || "Agent inconnu",
                agent.totalDays,
                agent.workingDays,
                agent.retardsAbsences,
            ]);

            // Tableau PDF
            autoTable(doc, {
                startY: 54,

                head: [[
                    "Agent",
                    "Jours du mois",
                    "Jours ouvrables",
                    "Retards + absences",
                ]],

                body: rows,

                theme: "grid",
                tableWidth: 190,

                styles: {
                    font: "helvetica",
                    fontSize: 10,
                    cellPadding: 5,
                    overflow: "linebreak",
                    valign: "middle",
                    halign: "center",
                    textColor: [50, 50, 50],
                    lineColor: [220, 220, 220],
                    lineWidth: 0.2,
                },

                headStyles: {
                    fillColor: black,
                    textColor: [255, 255, 255],
                    fontStyle: "bold",
                    halign: "center",
                    valign: "middle",
                },

                alternateRowStyles: {
                    fillColor: [245, 246, 248],
                },

                columnStyles: {
                    0: { cellWidth: 70, halign: "left" },
                    1: { cellWidth: 35 },
                    2: { cellWidth: 40 },
                    3: { cellWidth: 45 },
                },

                margin: {
                    left: (pageWidth - 190) / 2,
                    right: (pageWidth - 190) / 2,
                    bottom: 20,
                },

                didDrawPage: () => {
                    const pageNumber =
                        doc.internal.getCurrentPageInfo().pageNumber;

                    const totalPages = doc.internal.getNumberOfPages();

                    // Pied de page
                    doc.setDrawColor(220, 220, 220);

                    doc.line(
                        14,
                        pageHeight - 14,
                        pageWidth - 14,
                        pageHeight - 14
                    );

                    doc.setFont("helvetica", "normal");
                    doc.setFontSize(8);
                    doc.setTextColor(130, 130, 130);

                    doc.text(
                        "PresenceHub - Statistiques des présences",
                        14,
                        pageHeight - 8
                    );

                    doc.text(
                        `Page ${pageNumber} / ${totalPages}`,
                        pageWidth - 14,
                        pageHeight - 8,
                        { align: "right" }
                    );
                },
            });

            // Exportation
            const dateExport = new Date().toISOString().slice(0, 10);

            doc.save(
                `PresenceHub_Statistiques_${selectedYear}-${String(selectedMonthNumber).padStart(2, "0")}_${dateExport}.pdf`
            );

        } catch (error) {
            console.error(
                "Erreur lors de la génération du PDF :",
                error
            );

            alert("Impossible de générer le PDF. Vérifiez notamment le logo.");
        }
    };



    return (
        <div className="fixed inset-0 z-[100] bg-gray-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">

            <div
                className="bg-gray-50 w-full h-full max-w-[1800px] rounded-2xl shadow-2xl flex flex-col overflow-hidden">

                {/* HEADER */}
                <div className="bg-white border-b border-gray-200 px-5 py-4 flex justify-between items-center gap-3">
                    <div>
                        <h2 className="text-lg sm:text-xl font-bold text-black">
                            Statistiques des présences
                        </h2>
                        <p className="text-xs text-gray-400 mt-1">
                            Analyse mensuelle des agents, retards et absences
                            (<strong>{chartData.length}</strong> agent(s) affiché(s))
                        </p>
                    </div>


                    <div className="flex items-center gap-2">

                        <button
                            onClick={exportStatistiquesPDF}
                            disabled={chartData.length === 0}
                            className="px-4 py-2.5 bg-black hover:bg-gray-800 text-white text-xs font-semibold rounded-xl transition disabled:opacity-40"
                        >
                            ↓ Exporter PDF
                        </button>

                        <button
                            onClick={onClose}
                            className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-600 text-xl transition"
                        >
                            ✕
                        </button>

                    </div>

                </div>

                {/* FILTRES */}
                <div className="bg-white border-b border-gray-200 p-5">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">

                        {/* Recherche agent */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-2">
                                Rechercher un agent
                            </label>

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Nom ou prénom..."
                                className="w-full h-11 border border-gray-200 rounded-xl px-4 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 transition"
                            />
                        </div>

                        {/* Sélection du mois */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-2">
                                Sélectionner un mois
                            </label>

                            <select
                                value={selectedMonthValue}
                                onChange={(e) => setSelectedMonthValue(e.target.value)}
                                className="w-full h-11 border border-gray-200 rounded-xl px-4 text-sm bg-white outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 transition"
                            >
                                {monthOptions.map((value) => {
                                    const [y, m] = value.split("-").map(Number);

                                    return (
                                        <option key={value} value={value}>
                                            {monthNames[m - 1]} {y}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>

                        {/* Bouton effacer */}
                        <div>
                            <button
                                onClick={() => setSearch("")}
                                className="w-full h-11 bg-black hover:bg-gray-800 text-white text-sm font-semibold rounded-xl px-4 transition duration-200 shadow-sm"
                            >
                                Effacer la recherche
                            </button>
                        </div>

                    </div>
                </div>
                {/* GRAPHIQUES */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6">

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-6xl mx-auto">
                        {chartData.map((agent) => (
                            <div
                                key={agent.id}
                                className="bg-white border border-gray-200 rounded-xl p-3 hover:shadow-md transition"
                            >
                                <div className="flex justify-between items-center mb-5">
                                    <span className="text-xs font-semibold text-gray-500">
                                        PERFORMANCE MENSUELLE
                                    </span>

                                    <span
                                        className="text-[10px] font-bold text-orange-600 bg-orange-50 px-3 py-1.5 rounded-full">
                                        {monthNames[selectedMonthNumber - 1]} {selectedYear}
                                    </span>
                                </div>

                                {/* BARRES */}
                                <div
                                    className="h-[240px] flex items-end justify-center gap-5 border-b border-gray-200 px-2">
                                    {barsConfig.map((bar) => {
                                        const value = agent[bar.value];

                                        const height = value > 0 && agent.totalDays > 0
                                            ? Math.max((value / agent.totalDays) * 200, 8)
                                            : 0;

                                        return (
                                            <div
                                                key={bar.value}
                                                className="w-15 shrink-0 h-full flex flex-col items-center justify-end"
                                            >
                                                <span className="text-sm font-bold text-gray-700 mb-2">
                                                    {value}
                                                </span>

                                                <div
                                                    className={`w-full ${bar.color} rounded-t-md transition-all duration-500`}
                                                    style={{
                                                        height: `${height}px`,
                                                        minHeight: value > 0 ? "5px" : "0px",
                                                    }}
                                                />

                                                <span
                                                    className="text-[10px] text-gray-500 mt-3 text-center leading-tight min-h-[28px]">
                                                    {bar.label}
                                                </span>
                                            </div>
                                        );
                                    })}

                                </div>

                                {/* NOM AGENT */}
                                <div className="flex items-center justify-center gap-3 mt-5">
                                    <div
                                        className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-sm font-bold shrink-0">
                                        {agent.name
                                            .split(" ")
                                            .map((n) => n[0])
                                            .join("")
                                            .slice(0, 2)
                                            .toUpperCase()}
                                    </div>

                                    <p className="text-sm font-bold text-gray-800 text-center">
                                        {agent.name}
                                    </p>
                                </div>
                            </div>
                        ))}

                        {chartData.length === 0 && (
                            <div className="col-span-full bg-white rounded-xl border border-gray-200 p-12 text-center">
                                <p className="text-gray-400 text-sm">
                                    Aucun agent trouvé.
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* FOOTER */}
                <div
                    className="bg-white border-t border-gray-200 px-5 py-3 flex flex-wrap justify-between items-center gap-3">
                    <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                        <span>🩶 Jours du mois</span>
                        <span className="text-emerald-600">🟢 Jours ouvrables</span>
                        <span className="text-red-500">🔴 Retards + absences</span>
                    </div>

                    <button
                        onClick={onClose}
                        className="px-5 py-2 bg-black hover:bg-gray-700 text-white rounded-lg text-xs font-semibold"
                    >
                        Fermer
                    </button>
                </div>
            </div>
        </div>
    );
}
