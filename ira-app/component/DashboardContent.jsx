
"use client";

import {useEffect, useState} from "react";
import axios from "axios";
import PresenceChartsModal from "../component/PresenceChartsModal";
export default function DashboardContent({ setActiveTab }) {
    const [month, setMonth] = useState(11);
    const [year, setYear] = useState(2026);
    const [showChartModal, setShowChartModal] = useState(false);

    const [showFilters, setShowFilters] = useState(true);
    const [team, setTeam] = useState("Tous les agents");
    const [filterStatus, setFilterStatus] = useState("Tous les statuts");
    const [filterType, setFilterType] = useState("Tous les types");

    const [requests, setRequests] = useState( []);
    const [decisions, setDecisions] = useState({});
    const [pointages, setPointages] = useState([]);

     const [agents, setAgents] = useState([]);
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;



    const monthNames = [
        "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
        "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
    ];



    const dayNames = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

    const days = month && year
        ? Array.from(
            { length: new Date(year, month, 0).getDate() },
            (_, index) => {
                const date = new Date(year, month - 1, index + 1);

                return {
                    day: dayNames[date.getDay()],
                    date: index + 1,
                    iso: `${year}-${String(month).padStart(2, "0")}-${String(index + 1).padStart(2, "0")}`,
                };
            }
        )
        : [];


    function changeMonth(value) {
        let next = month + value;
        let nextYear = year;

        if (next > 12) {
            next = 1;
            nextYear++;
        }

        if (next < 1) {
            next = 12;
            nextYear--;
        }

        setMonth(next);
        setYear(nextYear);
    }



    const loadPresence = async () => {
        try {
            const res = await axios.get(
                `${apiUrl}/Presence/Allpresence.php`
            );

            if (res.data.data && Array.isArray(res.data.data)) {
                setPointages(res.data.data);
            }
        } catch (error) {
            console.error("Erreur de chargement des présences :", error);
        }
    };

    function getStatusColor(status) {
        if (status === "P") return "bg-emerald-100 text-emerald-700";
        if (status === "C") return "bg-purple-100 text-purple-700";
        if (status === "R") return "bg-amber-100 text-amber-700";
        if (status === "A") return "bg-red-100 text-red-700";
        return "bg-gray-50";
    }

    function handleDecision(name, decision) {
        setDecisions((previous) => ({
            ...previous,
            [name]: decision,
        }));
    }

    const pendingCount = requests.filter(
        (request) => !decisions[request.name]
    ).length;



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




    const getAgentName = (idAgent) => {
        const agent = agents.find(
            (a) => String(a.id) === String(idAgent)
        );

        if (!agent) return "Agent inconnu";

        return `${agent.prenom || ""} ${agent.nom || ""}`.trim();
    };


    const loadPermission=async()=>{
        try {
            const res = await axios.get(

                `${apiUrl}/Permission/getallPermission.php`
            );

            console.log(res.data.data)

            if (res.data.data  && res.data.data.length > 0){
                setRequests(
                    res.data.data);

            }   else {
                console.log("La réponse de l'API est incorrecte ou ne contient pas de données.",res);
            }
        } catch (error) {
            console.error("Une erreur s'est produite lors de la récupération des données de l'API : ", error);
        }


    };


    const formatDate = (date) => {
        if (!date) return "—";
        return new Date(`${date}T00:00:00`).toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    useEffect(() => {
        const today = new Date();

        setMonth(today.getMonth() + 1);
        setYear(today.getFullYear());

        loadPersonnel();
        loadPermission();
        loadPresence();
    }, []);




    const monthKey = month && year
        ? `${year}-${String(month).padStart(2, "0")}`
        : "";

    const monthPointages = pointages.filter((p) =>
        p.date_jour?.startsWith(monthKey)
    );

    const firstAttendanceDay = monthPointages.length > 0
        ? Math.min(
            ...monthPointages.map((p) =>
                Number(p.date_jour.split("-")[2])
            )
        )
        : 1;

// On ne montre que les jours à partir du premier enregistrement.
    const visibleDays = days.filter(
        (d) => d.date >= firstAttendanceDay
    );

    const getAgentStatus = (agent, day) => {

        // Samedi et dimanche : jours non ouvrables
        const date = new Date(`${day.iso}T00:00:00`);

        if (date.getDay() === 0 || date.getDay() === 6) {
            return "";
        }

        const agentId = agent.id ?? agent.id_agent;

        const attendance = pointages.find(
            (p) =>
                String(p.id_agent) === String(agentId) &&
                p.date_jour === day.iso
        );

        const today = new Date();
        const todayISO = [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0"),
        ].join("-");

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

        if (permission) return "C";

        // Vérifier la présence enregistrée
        if (attendance) {
            const heure = attendance.heure_arrivee;

            if (!heure) return "";

            return heure <= "07:00:00" || heure <= "07:00"
                ? "P"
                : "R";
        }

        // Ne pas déclarer absent un jour futur
        if (day.iso > todayISO) return "";

        // Pas d'absence avant le premier enregistrement de cet agent
        const agentDates = monthPointages
            .filter((p) => String(p.id_agent) === String(agentId))
            .map((p) => Number(p.date_jour.split("-")[2]));

        if (agentDates.length === 0) return "";

        const firstAgentDay = Math.min(...agentDates);

        if (day.date < firstAgentDay) return "";

        return "A";
    };

    // /*  formData.append("id_agent", form.agentId);
    //             formData.append("motif", form.motif.trim());
    //             formData.append("date_debut", form.debut);
    //             formData.append("date_fin", form.fin);
    //             formData.append("description", form.description?.trim() || "");
    //             formData.append("statut", form.statut);

    const savePermission = async (id,agentId,motif,debut,fin,description,statut) => {

       console.log(agentId,motif,debut,fin,description,statut)
//        return

        try {

            const formData = new FormData();
            formData.append("id", id);
            formData.append("id_agent", agentId);
            formData.append("motif", motif.trim());
            formData.append("date_debut", debut);
            formData.append("date_fin", fin);
            formData.append("description", description?.trim() || "");
            formData.append("statut", statut);
            const response = await axios.post(
                `${apiUrl}/Permission/updatePermission.php`,
                formData
            );

            if (response.data.success === false) {
                alert(response.data.message || "Une erreur est survenue.");
                return;
            }
            await loadPermission();

        } catch (error) {
            console.error("Erreur lors de l'enregistrement :", error);

            alert(
                error.response?.data?.message ||
                "Une erreur est survenue lors de l'enregistrement."
            );
        }
    };

// STATISTIQUES DYNAMIQUES DU TABLEAU
    const dashboardStats = agents.reduce(
        (stats, agent) => {
            visibleDays.forEach((day) => {
                const status = getAgentStatus(agent, day);

                if (status === "P") stats.present++;
                if (status === "A") stats.absent++;
                if (status === "C") stats.permission++;
                if (status === "R") stats.retard++;
            });

            return stats;
        },
        {
            present: 0,
            absent: 0,
            permission: 0,
            retard: 0,
        }
    );


    // Nombre total de jours calendaires du mois
    const totalDaysInMonth = days.length;

// Nombre de jours ouvrables : lundi à vendredi
    const workingDaysInMonth = days.filter((day) => {
        const date = new Date(`${day.iso}T00:00:00`);
        return date.getDay() !== 0 && date.getDay() !== 6;
    }).length;

// Statistiques individuelles de chaque agent
    const agentChartData = agents.map((agent) => {
        let retardsAbsences = 0;

        days.forEach((day) => {
            const status = getAgentStatus(agent, day);

            // Les retards et absences sont regroupés
            if (status === "R" || status === "A") {
                retardsAbsences++;
            }
        });

        return {
            id: agent.id ?? agent.id_agent,
            name: `${agent.prenom || ""} ${agent.nom || ""}`.trim(),
            totalDays: totalDaysInMonth,
            workingDays: workingDaysInMonth,
            retardsAbsences,
        };
    });

    return (
        <div className="space-y-6">

            {/* ACTIONS */}
            <div className="flex flex-wrap justify-end gap-2">
                <button
                    onClick={() => setActiveTab("Historique de présence")}
                    className="bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm hover:bg-gray-50"
                >
                    Calendrier complet ↗
                </button>

                {/*<button*/}
                {/*    onClick={() => setShowFilters(!showFilters)}*/}
                {/*    className="bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm hover:bg-gray-50"*/}
                {/*>*/}
                {/*    ⚙ {showFilters ? "Masquer filtres" : "Afficher filtres"}*/}
                {/*</button>*/}
            </div>

            {/* FILTERS */}
            {/*{showFilters && (*/}
            {/*    <div className="bg-white border border-gray-200 rounded-xl p-5">*/}
            {/*        <div className="flex items-center justify-between mb-4">*/}
            {/*            <div>*/}
            {/*                <p className="text-sm font-semibold">Filtres</p>*/}
            {/*                <p className="text-xs text-gray-400 mt-1">*/}
            {/*                    Affinez les données affichées*/}
            {/*                </p>*/}
            {/*            </div>*/}

            {/*            <button*/}
            {/*                onClick={() => {*/}
            {/*                    setTeam("Tous les agents");*/}
            {/*                    setFilterStatus("Tous les statuts");*/}
            {/*                    setFilterType("Tous les types");*/}
            {/*                }}*/}
            {/*                className="text-xs text-gray-500 hover:text-black"*/}
            {/*            >*/}
            {/*                Réinitialiser*/}
            {/*            </button>*/}
            {/*        </div>*/}

            {/*        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">*/}
            {/*            <div>*/}
            {/*                <label className="text-xs text-gray-500 block mb-2">*/}
            {/*                    Équipe*/}
            {/*                </label>*/}
            {/*                <select*/}
            {/*                    value={team}*/}
            {/*                    onChange={(e) => setTeam(e.target.value)}*/}
            {/*                    className="w-full h-10 border border-gray-200 rounded-lg px-3 text-sm bg-white outline-none focus:border-black"*/}
            {/*                >*/}
            {/*                    <option>Tous les agents</option>*/}
            {/*                    <option>Administration</option>*/}
            {/*                    <option>Comptabilité</option>*/}
            {/*                    <option>Informatique</option>*/}
            {/*                </select>*/}
            {/*            </div>*/}

            {/*            <div>*/}
            {/*                <label className="text-xs text-gray-500 block mb-2">*/}
            {/*                    Statut*/}
            {/*                </label>*/}
            {/*                <select*/}
            {/*                    value={filterStatus}*/}
            {/*                    onChange={(e) => setFilterStatus(e.target.value)}*/}
            {/*                    className="w-full h-10 border border-gray-200 rounded-lg px-3 text-sm bg-white outline-none focus:border-black"*/}
            {/*                >*/}
            {/*                    <option>Tous les statuts</option>*/}
            {/*                    <option>Présent</option>*/}
            {/*                    <option>Absent</option>*/}
            {/*                    <option>Retard</option>*/}
            {/*                    <option>Congé</option>*/}
            {/*                </select>*/}
            {/*            </div>*/}

            {/*            <div>*/}
            {/*                <label className="text-xs text-gray-500 block mb-2">*/}
            {/*                    Type de demande*/}
            {/*                </label>*/}
            {/*                <select*/}
            {/*                    value={filterType}*/}
            {/*                    onChange={(e) => setFilterType(e.target.value)}*/}
            {/*                    className="w-full h-10 border border-gray-200 rounded-lg px-3 text-sm bg-white outline-none focus:border-black"*/}
            {/*                >*/}
            {/*                    <option>Tous les types</option>*/}
            {/*                    <option>Congé annuel</option>*/}
            {/*                    <option>Maladie</option>*/}
            {/*                    <option>Permission</option>*/}
            {/*                    <option>Absence exceptionnelle</option>*/}
            {/*                </select>*/}
            {/*            </div>*/}
            {/*        </div>*/}
            {/*    </div>*/}
            {/*)}*/}

            {/* CALENDAR HEADER */}
            <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between">
                <button
                    onClick={() => changeMonth(-1)}
                    className="w-9 h-9 border rounded-lg hover:bg-gray-50"
                >
                    ‹
                </button>

                <div className="flex items-center gap-4">
                    <h3 className="font-bold text-lg">
                        {monthNames[month - 1]} {year}
                    </h3>

                    <button
                        onClick={() => {
                            const today = new Date();
                            setMonth(today.getMonth() + 1);
                            setYear(today.getFullYear());
                        }}
                        className="text-xs border rounded-lg px-3 py-2 hover:bg-gray-50"
                    >
                        Aujourd'hui
                    </button>
                </div>

                <button
                    onClick={() => changeMonth(1)}
                    className="w-9 h-9 border rounded-lg hover:bg-gray-50"
                >
                    ›
                </button>
            </div>

            {/* STATISTICS */}
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">

                {[
                    {
                        title: "Agents",
                        value: agents.length,
                        icon: "♙",
                        color: "text-blue-600",
                        bg: "bg-blue-50",
                    },
                    {
                        title: "Présents",
                        value: dashboardStats.present,
                        icon: "✓",
                        color: "text-emerald-600",
                        bg: "bg-emerald-50",
                    },
                    {
                        title: "Absents",
                        value: dashboardStats.absent,
                        icon: "!",
                        color: "text-red-600",
                        bg: "bg-red-50",
                    },
                    {
                        title: "Retards",
                        value: dashboardStats.retard,
                        icon: "↗",
                        color: "text-amber-600",
                        bg: "bg-amber-50",
                    },
                ].map((stat) => (
                    <div
                        key={stat.title}
                        className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-sm transition"
                    >
                        <div className="flex justify-between items-center">
                <span className="text-xs text-gray-500 font-medium">
                    {stat.title}
                </span>

                            <span
                                className={`w-9 h-9 rounded-lg ${stat.bg} ${stat.color} flex items-center justify-center font-bold`}
                            >
                    {stat.icon}
                </span>
                        </div>

                        <p className="text-2xl font-bold mt-3 tabular-nums">
                            {String(stat.value).padStart(2, "0")}
                        </p>
                    </div>
                ))}
            </div>
            {/* CALENDAR AND REQUESTS */}

            {/* CALENDAR AND REQUESTS */}
            <div className="grid grid-cols-1 2xl:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">

                {/* ATTENDANCE CALENDAR */}
                <section className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden min-w-0">

                    {/* HEADER */}
                    <div className="p-5 border-b border-gray-100 flex flex-wrap justify-between items-center gap-3">
                        <div>
                            <h3 className="font-bold text-sm text-gray-900">
                                Présences de l'équipe
                            </h3>
                            <p className="text-xs text-gray-400 mt-1">
                                Suivi quotidien des agents
                            </p>
                        </div>

                        <button
                            onClick={() => setActiveTab("Historique de présence")}
                            className="text-xs font-semibold text-gray-700 hover:text-orange-600 transition"
                        >
                            Voir historique →
                        </button>
                    </div>

                    {/* CALENDAR */}
                    <div className="overflow-x-auto">
                        <div className="min-w-[650px]">

                            {/* DAYS HEADER */}
                            <div
                                className="grid bg-gray-50 border-b border-gray-100"
                                style={{
                                    gridTemplateColumns: `155px repeat(${visibleDays.length}, minmax(40px, 1fr))`
                                }}
                            >
                                <div className="p-3 text-xs font-semibold text-gray-500">
                                    Agent
                                </div>

                                {visibleDays.map((d) => (
                                    <div
                                        key={d.iso}
                                        className="text-center py-3 border-l border-gray-100"
                                    >
                                        <p className="text-[10px] text-gray-400">
                                            {d.day}
                                        </p>
                                        <p className="text-xs font-bold text-gray-800 mt-1">
                                            {d.date}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* AGENTS */}
                            {agents.map((agent, index) => (
                                <div
                                    key={agent.id ?? agent.id_agent ?? index}
                                    className="grid border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition"
                                    style={{
                                        gridTemplateColumns: `155px repeat(${visibleDays.length}, minmax(40px, 1fr))`
                                    }}
                                >
                                    <div className="flex items-center gap-2 p-3 min-w-0">
                                        <div className="w-8 h-8 shrink-0 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-xs">
                                            {getAgentName(agent.id ?? agent.id_agent)
                                                .split(" ")
                                                .map(n => n[0])
                                                .join("")
                                                .slice(0, 2)
                                                .toUpperCase()}
                                        </div>

                                        <span className="text-xs text-gray-800 font-medium truncate">
                                {agent.nom}
                            </span>
                                    </div>

                                    {visibleDays.map((day) => {
                                        const status = getAgentStatus(agent, day);

                                        return (
                                            <div
                                                key={`${agent.id ?? agent.id_agent}-${day.iso}`}
                                                className="border-l border-gray-100 flex justify-center items-center py-3"
                                            >
                                                {status && (
                                                    <span
                                                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold ${getStatusColor(status)}`}
                                                    >
                                            {status}
                                        </span>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}

                            {agents.length === 0 && (
                                <div className="py-10 text-center text-sm text-gray-400">
                                    Aucun agent disponible.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* LEGEND */}
                    <div className="p-4 bg-gray-50/70 border-t border-gray-100 flex flex-wrap gap-5">
                        {[
                            ["P", "Présent", "bg-emerald-100 text-emerald-700"],
                            ["A", "Absent", "bg-red-100 text-red-700"],
                            ["R", "Retard", "bg-amber-100 text-amber-700"],
                            ["C", "Congé", "bg-purple-100 text-purple-700"],
                        ].map(([code, label, color]) => (
                            <div key={code} className="flex items-center gap-2">
                    <span className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold ${color}`}>
                        {code}
                    </span>
                                <span className="text-[11px] text-gray-500">
                        {label}
                    </span>
                            </div>
                        ))}
                    </div>
                </section>





                {/* TABLEAU 2 : HISTOGRAMME DES STATISTIQUES PAR AGENT */}
                <section className="bg-white border border-gray-200 rounded-xl overflow-hidden">

                    <div
                        className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                        {/* Titre et description */}
                        <div className="min-w-0">
                            <h3 className="font-bold text-sm text-gray-800">
                                Statistiques mensuelles par agent
                            </h3>

                            <p className="text-xs text-gray-400 mt-1">
                                Comparaison des jours du mois et des performances individuelles
                            </p>
                        </div>

                        {/* Actions et période */}
                        <div className="flex flex-wrap items-center gap-3">

        <span className="text-xs font-semibold bg-orange-50 text-orange-600 px-3 py-2.5 rounded-lg whitespace-nowrap">
            {monthNames[month - 1]} {year}
        </span>

                            <button
                                onClick={() => setShowChartModal(true)}
                                className="flex items-center justify-center gap-2 bg-black hover:bg-gray-800 text-white px-4 py-2.5 rounded-lg text-xs font-semibold shadow-sm transition duration-200 whitespace-nowrap"
                            >
                                <span className="text-base">⛶</span>
                                Voir en plein écran
                            </button>

                        </div>
                    </div>
                    {/* LÉGENDE */}
                    <div className="flex flex-wrap gap-5 px-5 py-4 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-sm bg-slate-500"></span>
                            <span className="text-xs text-gray-500">Jours du mois</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-sm bg-emerald-500"></span>
                            <span className="text-xs text-gray-500">Jours ouvrables</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-sm bg-red-500"></span>
                            <span className="text-xs text-gray-500">Retards + absences</span>
                        </div>
                    </div>

                    {/* HISTOGRAMME : 3 AGENTS PAR LIGNE */}
                    <div className="p-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-4xl mx-auto">

                            {agentChartData.map((agent) => {
                                const maxHeight = 150;

                                const bars = [
                                    {
                                        label: "Jours",
                                        value: agent.totalDays,
                                        color: "bg-slate-500",
                                    },
                                    {
                                        label: "Ouvrables",
                                        value: agent.workingDays,
                                        color: "bg-emerald-500",
                                    },
                                    {
                                        label: "Retards + abs.",
                                        value: agent.retardsAbsences,
                                        color: "bg-red-500",
                                    },
                                ];

                                return (
                                    <div
                                        key={agent.id}
                                        className="bg-gray-50 border border-gray-100 rounded-xl p-4 hover:shadow-md transition-shadow"
                                    >
                                        {/* GRAPHIQUE */}
                                        <div className="flex items-end justify-center gap-2 h-[190px] border-b border-gray-200 px-1">

                                            {bars.map((bar) => {
                                                const height =
                                                    agent.totalDays > 0
                                                        ? (bar.value / agent.totalDays) * maxHeight
                                                        : 0;

                                                return (
                                                    <div
                                                        key={bar.label}
                                                        className="flex-1 flex flex-col items-center justify-end h-full max-w-[65px]"
                                                        title={`${bar.label} : ${bar.value}`}
                                                    >
                                    <span className="text-xs font-bold text-gray-700 mb-2">
                                        {bar.value}
                                    </span>

                                                        <div
                                                            className={`w-1/2 max-w-[25px] ${bar.color} rounded-t-md transition-all duration-500`}

                                                            style={{
                                                                height: `${height}px`,
                                                                minHeight: bar.value > 0 ? "4px" : "0px",
                                                            }}
                                                        />

                                                        <span className="text-[10px] text-gray-500 mt-2 text-center leading-tight">
                                        {bar.label}
                                    </span>
                                                    </div>
                                                );
                                            })}

                                        </div>

                                        {/* NOM DE L'AGENT SOUS LE GRAPHIQUE */}
                                        <div className="flex items-center justify-center gap-2 mt-4">
                                            <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xs font-bold">
                                                {agent.name
                                                    .split(" ")
                                                    .map((n) => n[0])
                                                    .join("")
                                                    .slice(0, 2)
                                                    .toUpperCase()}
                                            </div>

                                            <span className="text-sm font-semibold text-gray-700 text-center">
                            {agent.name}
                        </span>
                                        </div>
                                    </div>
                                );
                            })}

                            {agentChartData.length === 0 && (
                                <p className="col-span-full text-center text-sm text-gray-400 py-10">
                                    Aucun agent disponible.
                                </p>
                            )}

                        </div>
                    </div>
                    <div className="px-5 py-3 bg-gray-50 border-t border-gray-100">
                        <p className="text-[11px] text-gray-500">
                            Les week-ends sont exclus des jours ouvrables.
                            Les retards et absences sont regroupés dans la barre rouge.
                        </p>
                    </div>

                </section>



                {/* PENDING REQUESTS */}
                <section className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                    <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                        <div>
                            <h3 className="font-bold text-sm">
                                Permissions en attente
                            </h3>
                            <p className="text-xs text-gray-400 mt-1">
                                Demandes à traiter
                            </p>
                        </div>

                        <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-full">
                            {pendingCount}
                        </span>
                    </div>

                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-3">
                        {requests.filter((r) => !decisions[r.name]).map((request, index) => (
                            <div
                                key={request.id ?? `${request.id_agent}-${request.date_debut}-${index}`}
                                className="border border-gray-100 rounded-xl p-4 hover:border-orange-200 hover:shadow-sm transition min-w-0"
                            >
                                <div className="flex items-center gap-2">
                                    {/*<div*/}
                                    {/*    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${request.color}`}>*/}
                                    {/*    /!*{request.initials}*!/*/}

                                    <div
                                        className="w-10 h-10 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-sm">
                                        {/*{agent.prenom[0]}{agent.nom[0]}*/}
                                        {getAgentName(request.id_agent)
                                            .split(" ")
                                            .map(n => n[0])
                                            .join("")
                                            .slice(0, 2)
                                            .toUpperCase()}


                                    </div>

                                    <div className="min-w-0">
                                        <p className="text-xs font-bold">
                                            {getAgentName(request.id_agent)}
                                        </p>
                                        <p className="text-[10px] text-gray-400">
                                            {request.description}
                                        </p>
                                    </div>
                                </div>

                                <p className="text-xs text-gray-500 mt-4">
                                    ▦ du {formatDate(request.date_debut)} au {formatDate(request.date_fin)}
                                </p>
                                <p className=" text-xl text-gray-800 mt-4">
                                    {request.statut}
                                </p>

                                <div className="flex gap-2 mt-4">
                                    {/* Accepter */}
                                    <button
                                        onClick={() => {
                                            savePermission(
                                                request.id,
                                                request.id_agent,
                                                request.motif,
                                                request.date_debut,
                                                request.date_fin,
                                                request.description,
                                                "ACCEPTEE"
                                            );
                                        }}
                                        className="flex-1 py-2 text-[11px] font-semibold text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-50"
                                    >
                                        ✓ Accepter
                                    </button>

                                    {/* Refuser */}
                                    <button
                                        onClick={() => {
                                            savePermission(
                                                request.id,
                                                request.id_agent,
                                                request.motif,
                                                request.date_debut,
                                                request.date_fin,
                                                request.description,
                                                "REFUSEE"
                                            );
                                        }}
                                        className="flex-1 py-2 text-[11px] font-semibold text-red-600 border border-red-200 rounded-lg hover:bg-red-50"
                                    >
                                        ✕ Refuser
                                    </button>

                                    {/* Remettre en attente */}
                                    <button
                                        onClick={() => {
                                            savePermission(
                                                request.id,
                                                request.id_agent,
                                                request.motif,
                                                request.date_debut,
                                                request.date_fin,
                                                request.description,
                                                "EN_ATTENTE"
                                            );
                                        }}
                                        className="flex-1 py-2 text-[11px] font-semibold text-amber-700 border border-amber-200 rounded-lg hover:bg-amber-50"
                                    >
                                        ↻ En attente
                                    </button>
                                </div>
                            </div>
                        ))}

                        {pendingCount === 0 && (
                            <div className="text-center py-8 text-sm text-gray-400">
                                Toutes les demandes ont été traitées.
                            </div>
                        )}
                    </div>

                    <button
                        onClick={() => setActiveTab("Permissions")}
                        className="w-full p-4 border-t border-gray-100 text-xs font-semibold hover:bg-gray-50"
                    >
                        Voir toutes les demandes →
                    </button>
                </section>



            </div>


            <PresenceChartsModal
                isOpen={showChartModal}
                onClose={() => setShowChartModal(false)}
                agents={agents}
                pointages={pointages}
                requests={requests}
                month={month}
                year={year}
            />

        </div>
    );
}
