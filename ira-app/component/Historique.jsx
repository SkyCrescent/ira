
"use client";

import {useEffect, useState} from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const initialHistory = [
    { id: 1, agent: "Jean Martin", date: "2026-11-29", arrivee: "07:45", depart: "16:05", statut: "PRESENT" },
    { id: 2, agent: "Marie Dupont", date: "2026-11-29", arrivee: "--", depart: "--", statut: "CONGE" },
    { id: 3, agent: "Paul Bernard", date: "2026-11-29", arrivee: "08:35", depart: "16:10", statut: "RETARD" },
    { id: 4, agent: "Sophie Laurent", date: "2026-11-29", arrivee: "--", depart: "--", statut: "ABSENT" },
    { id: 5, agent: "David Moreau", date: "2026-11-29", arrivee: "07:55", depart: "16:00", statut: "PRESENT" },
    { id: 6, agent: "Jean Martin", date: "2026-11-28", arrivee: "07:50", depart: "16:00", statut: "PRESENT" },
];

const statusStyle = {
    PRESENT: "bg-green-50 text-green-700",
    ABSENT: "bg-red-50 text-red-700",
    RETARD: "bg-amber-50 text-amber-700",
    CONGE: "bg-purple-50 text-purple-700",
};

export default function PresenceHistory() {
   const [presence,SetPresence] = useState([]);
    // const [search, setSearch] = useState("");
    // const [date, setDate] = useState("2026-11-29");
    // const [status, setStatus] = useState("TOUS");

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    //const [agents, setAgents] = useState([]);
    const [today, setToday] = useState("");
    // const [currentTime, setCurrentTime] = useState("");



    const [agents, setAgents] = useState([]);
    const [pointages, setPointages] = useState([]);
    const [requests, setRequests] = useState([]);

    const [search, setSearch] = useState("");
    const [date, setDate] = useState("");
    const [status, setStatus] = useState("TOUS");
    const [currentTime, setCurrentTime] = useState("");



    // Construire les lignes à partir des pointages réellement récupérés
    const history = presence.map((item) => {
        const agent = agents.find(
            (a) =>
                String(a.id ?? a.id_agent) === String(item.id_agent)
        );

        const permission = requests.find((p) => {
            const memeAgent =
                String(p.id_agent) === String(item.id_agent);

            const statutAccepte = [
                "ACCEPTEE",
                "APPROUVEE",
                "VALIDEE",
            ].includes(String(p.statut || "").toUpperCase());

            const dateValide =
                item.date_jour >= p.date_debut &&
                item.date_jour <= p.date_fin;

            return memeAgent && statutAccepte && dateValide;
        });

        let statut = item.statut || "PRESENT";

        if (permission) {
            statut = "CONGE";
        }

        return {
            ...item,
            agent: agent
                ? `${agent.prenom || ""} ${agent.nom || ""}`.trim()
                : item.agent || "Agent inconnu",
            statut,
        };
    });

    const filtered = history.filter((item) => {
        const matchesName = item.agent
            .toLowerCase()
            .includes(search.toLowerCase().trim());

        const matchesDate =
            !date || item.date_jour === date;

        const matchesStatus =
            status === "TOUS" ||
            String(item.statut).toUpperCase() === status;

        return matchesName && matchesDate && matchesStatus;
    });

    const counts = {
        present: filtered.filter(
            (x) => x.statut === "PRESENT"
        ).length,

        absent: filtered.filter(
            (x) => x.statut === "ABSENT"
        ).length,

        retard: filtered.filter(
            (x) => x.statut === "RETARD"
        ).length,

        conge: filtered.filter(
            (x) => x.statut === "CONGE"
        ).length,
    };




    // const filtered = history.filter((item) => {
    //     const matchesName = item.agent
    //         .toLowerCase()
    //         .includes(search.toLowerCase());
    //
    //     const matchesDate = !date || item.date === date;
    //     const matchesStatus = status === "TOUS" || item.statut === status;
    //
    //     return matchesName && matchesDate && matchesStatus;
    // });



    function formatDate(value) {
        if (!value) return "Toutes les dates";

        return new Date(value + "T00:00:00").toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
    }

    function exportCSV() {
        const headers = ["Agent", "Date", "Arrivée", "Départ", "Statut"];

        const rows = filtered.map(item => [
            item.agent,
            item.date,
            item.arrivee,
            item.depart,
            item.statut,
        ]);

        const csv = [
            headers,
            ...rows,
        ]
            .map(row =>
                row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(";")
            )
            .join("\n");

        const blob = new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `historique-presences-${date || "complet"}.csv`;
        link.click();

        URL.revokeObjectURL(url);
    }

    const statistics = [
        {
            label: "Présents",
            value: counts.present,
            color: "text-green-600",
            indicator: "bg-green-500",
        },
        {
            label: "Absents",
            value: counts.absent,
            color: "text-red-600",
            indicator: "bg-red-500",
        },
        {
            label: "Retards",
            value: counts.retard,
            color: "text-amber-600",
            indicator: "bg-amber-500",
        },
        {
            label: "En congé",
            value: counts.conge,
            color: "text-purple-600",
            indicator: "bg-purple-500",
        },
    ];



    const loadPersonnel=async()=>{
        try {
            const res = await axios.get(

                `${apiUrl}/agents/getallAgents.php`
            );

            console.log(res.data.data)

            if (res.data.data  && res.data.data.length > 0){
                setAgents(
                    res.data.data);

            }   else {
                console.log("La réponse de l'API est incorrecte ou ne contient pas de données.",res);
            }
        } catch (error) {
            console.error("Une erreur s'est produite lors de la récupération des données de l'API : ", error);
        }


    };

    // const loadAllPointages=async()=>{
    //     try {
    //         const res = await axios.get(
    //
    //             `${apiUrl}/Presence/Allpresence.php`
    //         );
    //
    //         console.log(res.data.data)
    //
    //         if (res.data.data  && res.data.data.length > 0){
    //             SetPresence(
    //                 res.data.data);
    //
    //         }   else {
    //             console.log("La réponse de l'API est incorrecte ou ne contient pas de données.",res);
    //         }
    //     } catch (error) {
    //         console.error("Une erreur s'est produite lors de la récupération des données de l'API : ", error);
    //     }
    //
    //
    // };
    const loadAllPointages = async () => {
        try {
            const res = await axios.get(
                `${apiUrl}/Presence/Allpresence.php`
            );

            const data = res.data?.data;
            const rows = Array.isArray(data)
                ? (Array.isArray(data[0]) ? data[0] : data)
                : [];

            SetPresence(rows.map((r) => ({
                ...r,
                id_agent: r.id_agent ?? r.IdAgent,
                date_jour: String(r.date_jour ?? r.date ?? "").slice(0, 10),
                heure_arrivee: r.heure_arrivee ?? r.arrivee ?? null,
                heure_fin: r.heure_fin ?? r.depart ?? null,
            })));

        } catch (error) {
            console.error(
                "Erreur lors du chargement des pointages :",
                error.response?.data || error.message
            );

            SetPresence([]);
        }
    };


    const loadPointages = async (date = today) => {
        if (!date) return;

        try {
            const formData = new FormData();
            formData.append("date", date);

            const res = await axios.post(
                `${apiUrl}/Presence/presence.php`,
                formData
            );

            //  console.log("Réponse API pointages :", res.data);

            const data = res.data?.data;

            // Accepte les deux formats : data = [...] ou data = [[...]]
            const rows = Array.isArray(data)
                ? (Array.isArray(data[0]) ? data[0] : data)
                : [];

            console.log("Pointages récupérés :", rows);

            setPointages(
                rows.map((r) => ({
                    ...r,
                    id_agent: r.id_agent ?? r.IdAgent,
                    date_jour: String(r.date_jour ?? r.date ?? "").slice(0, 10),
                    heure_arrivee: r.heure_arrivee ?? r.arrivee ?? null,
                    heure_fin: r.heure_fin ?? r.depart ?? null,
                }))
            );

        } catch (error) {
            console.error(
                "Erreur de chargement des pointages :",
                error.response?.data || error.message
            );

            setPointages([]);
        }
    };




    const loadPermission=async()=>{
        try {
            const res = await axios.get(

                `${apiUrl}/Permission/getallPermission.php`
            );

          //  console.log(res.data.data)

            if (res.data.data  && res.data.data.length > 0){
                setRequests(res.data.data);

            }   else {
                console.log("La réponse de l'API est incorrecte ou ne contient pas de données.",res);
            }
        } catch (error) {
            console.error("Une erreur s'est produite lors de la récupération des données de l'API : ", error);
        }


    };


    useEffect(() => {
        loadAllPointages();
        loadPersonnel();
        loadPermission();
    }, []);
    useEffect(() => {
        if (today) {
            loadPointages(today);
        }
    }, [today]);

    const getAgentName = (id) => {
        const agent = agents.find(
            (a) => String(a.id) === String(id)
        );

        return agent
            ? `${agent.prenom || ""} ${agent.nom || ""}`.trim()
            : "Agent inconnu";
    };
    useEffect(() => {
        const updateTime = () => {
            const now = new Date();

            setCurrentTime(
                now.toLocaleTimeString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                })
            );
        };

        updateTime();

        const interval = setInterval(updateTime, 1000);

        return () => clearInterval(interval);
    }, []);


    const exportHistoriquePDF = async () => {
        if (filtered.length === 0) {
            alert("Aucun enregistrement à exporter.");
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
            const responseLogo = await fetch("/IRA.png");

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

            // Titre principal centré
            doc.setFont("helvetica", "bold");
            doc.setFontSize(20);
            doc.setTextColor(...black);

            doc.text(
                "GESTION DU PERSONNEL",
                pageWidth / 2,
                19,
                { align: "center" }
            );

            // Sous-titres centrés
            doc.setFont("helvetica", "normal");
            doc.setFontSize(12);
            doc.setTextColor(...gray);

            doc.text(
                "HISTORIQUE DES PRÉSENCES",
                pageWidth / 2,
                27,
                { align: "center" }
            );

            doc.setFontSize(9);

            doc.text(
                date ? `Journée du ${formatDate(date)}` : "Registre général des présences",
                pageWidth / 2,
                35,
                { align: "center" }
            );

            doc.text(
                `Nombre d'enregistrements : ${filtered.length}`,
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
            const rows = filtered.map((item) => [
                item.agent || "Agent inconnu",
                item.date_jour ? formatDate(item.date_jour) : "-",
                item.heure_arrivee
                    ? String(item.heure_arrivee).slice(0, 5)
                    : "--",
                item.heure_fin
                    ? String(item.heure_fin).slice(0, 5)
                    : "--",
                item.statut || "-",
            ]);

            // Tableau centré
            autoTable(doc, {
                startY: 54,

                head: [[
                    "Agent",
                    "Date",
                    "Heure d'arrivée",
                    "Heure de départ",
                    "Statut",
                ]],

                body: rows,

                theme: "grid",
                tableWidth: 180,

                styles: {
                    font: "helvetica",
                    fontSize: 9,
                    cellPadding: 4,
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
                    0: { cellWidth: 50 },
                    1: { cellWidth: 38 },
                    2: { cellWidth: 30 },
                    3: { cellWidth: 30 },
                    4: { cellWidth: 32 },
                },

                margin: {
                    left: (pageWidth - 180) / 2,
                    right: (pageWidth - 180) / 2,
                    bottom: 20,
                },

                didDrawPage: () => {
                    const pageNumber =
                        doc.internal.getCurrentPageInfo().pageNumber;

                    const totalPages = doc.internal.getNumberOfPages();

                    // Ligne du pied de page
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
                        "IRAHub - Historique des présences",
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

            // Nom du fichier
            const dateExport = new Date().toISOString().slice(0, 10);

            doc.save(`PresenceHub_Historique_${date || dateExport}.pdf`);

        } catch (error) {
            console.error(
                "Erreur lors de la génération du PDF :",
                error
            );

            alert("Impossible de générer le PDF. Vérifiez notamment le logo.");
        }
    };



    return (
        <div className="space-y-6">

            {/* EN-TÊTE */}
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    {/*<h3 className="text-lg font-bold text-gray-900">*/}
                    {/*    Historique des présences*/}
                    {/*</h3>*/}

                    <p className="text-sm text-gray-500 mt-1">
                        Consultez et suivez les présences quotidiennes de vos agents.
                    </p>
                </div>

                <button
                    onClick={exportHistoriquePDF}
                    disabled={filtered.length === 0}
                    className="bg-black text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-gray-800 active:scale-[0.98] transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
                >
                    <span>↓</span>
                    Exporter
                </button>
            </div>

            {/* STATISTIQUES */}
            {/*<div className="grid grid-cols-2 xl:grid-cols-4 gap-3">*/}
            {/*    {statistics.map((stat) => (*/}
            {/*        <div*/}
            {/*            key={stat.label}*/}
            {/*            className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-sm transition"*/}
            {/*        >*/}
            {/*            <div className="flex justify-between items-center">*/}
            {/*                <p className="text-xs text-gray-500">*/}
            {/*                    {stat.label}*/}
            {/*                </p>*/}

            {/*                <span className={`w-2 h-2 rounded-full ${stat.indicator}`} />*/}
            {/*            </div>*/}

            {/*            <p className={`text-2xl font-bold mt-3 ${stat.color}`}>*/}
            {/*                {stat.value.toString().padStart(2, "0")}*/}
            {/*            </p>*/}
            {/*        </div>*/}
            {/*    ))}*/}
            {/*</div>*/}

            {/* FILTRES */}
            <div className="bg-white border border-gray-200 rounded-xl p-5">
                <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
                    <div>
                        <h4 className="font-bold text-sm text-gray-900">
                            Rechercher une présence
                        </h4>

                        <p className="text-xs text-gray-400 mt-1">
                            Filtrez les enregistrements selon vos critères.
                        </p>
                    </div>

                    <button
                        onClick={() => {
                            setSearch("");
                            setDate("");
                            setStatus("TOUS");
                        }}
                        className="text-xs font-semibold text-gray-500 hover:text-black transition"
                    >
                        Réinitialiser les filtres
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                    {/* AGENT */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Agent
                        </label>

                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Nom de l'agent..."
                            className="w-full border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm outline-none transition focus:bg-white focus:border-black"
                        />
                    </div>

                    {/* DATE */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Date
                        </label>

                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm outline-none transition focus:bg-white focus:border-black"
                        />
                    </div>

                    {/* STATUT */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Statut
                        </label>

                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm outline-none transition focus:bg-white focus:border-black"
                        >
                            <option value="TOUS">Tous les statuts</option>
                            <option value="PRESENT">Présent</option>
                            <option value="ABSENT">Absent</option>
                            <option value="RETARD">Retard</option>
                            <option value="CONGE">Congé</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* TABLEAU */}
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

                <div className="p-5 border-b border-gray-100 flex flex-wrap justify-between items-center gap-3">
                    <div>
                        <h4 className="font-bold text-sm text-gray-900">
                            Registre journalier
                        </h4>

                        <p className="text-xs text-gray-400 mt-1">
                            {filtered.length} enregistrement(s)
                        </p>
                    </div>

                    <span className="text-xs text-gray-500 bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                        {formatDate(date)}
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] text-left">

                        <thead className="bg-gray-50 text-xs text-gray-500">
                        <tr>
                            <th className="p-4 font-semibold">Agent</th>
                            <th className="p-4 font-semibold">Date</th>
                            <th className="p-4 font-semibold">Arrivée</th>
                            <th className="p-4 font-semibold">Départ</th>
                            <th className="p-4 font-semibold">Statut</th>
                        </tr>
                        </thead>

                        <tbody>
                        {filtered.map((item, index) => (
                            <tr
                                key={`${item.id ?? item.id_agent}-${item.date_jour}-${index}`}
                                className="border-t border-gray-100 hover:bg-gray-50/70 transition"
                            >
                                <td className="p-4">
                                    <p className="text-sm font-semibold text-gray-900">
                                        {item.agent}
                                    </p>
                                </td>

                                <td className="p-4 text-sm text-gray-500">
                                    {formatDate(item.date_jour)}
                                </td>

                                <td className="p-4 text-sm font-medium text-gray-700">
                                    {item.heure_arrivee}
                                </td>

                                <td className="p-4 text-sm font-medium text-gray-700">
                                    {item.heure_fin
                                        ? item.heure_fin.slice(0, 5)
                                        : currentTime < "17:00"
                                            ? (
                                                <span className="text-amber-600">
                    En attente (17h)
                </span>
                                            )
                                            : (
                                                <span className="text-gray-400">
                    Non enregistré
                </span>
                                            )
                                    }
                                </td>

                                <td className="p-4">
                                        <span
                                            className={`text-[11px] font-semibold px-3 py-1.5 rounded-full ${statusStyle[item.statut]}`}
                                        >
                                            {item.statut}
                                        </span>
                                </td>
                            </tr>
                        ))}

                        {filtered.length === 0 && (
                            <tr>
                                <td colSpan="5" className="p-10 text-center">
                                    <p className="text-sm font-medium text-gray-500">
                                        Aucun enregistrement trouvé.
                                    </p>

                                    <p className="text-xs text-gray-400 mt-1">
                                        Essayez de modifier vos filtres.
                                    </p>
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
