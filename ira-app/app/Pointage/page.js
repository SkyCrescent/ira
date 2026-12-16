"use client";

import { useEffect, useState } from "react";
import axios from "axios";

// const agents = [
//     "Jean Martin",
//     "Marie Dupont",
//     "Paul Bernard",
//     "Sophie Laurent",
//     "David Moreau",
// ];

export default function Page() {
    const [agents, setAgents] = useState([]);
    const [selectedAgent, setSelectedAgent] = useState("");
    const [records, setRecords] = useState([]);
    const [message, setMessage] = useState("");
    const [today, setToday] = useState("");
    const [dateLabel, setDateLabel] = useState("Chargement...");
    const [currentTime, setCurrentTime] = useState("");
   // const [agents, setAgents] = useState([]);
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;





    const record = records.find(
        (r) =>
            String(r.id_agent) === String(selectedAgent) &&
            r.date_jour === today
    );

    const todayRecords = records;

    useEffect(() => {
        const updateDateTime = () => {
            const now = new Date();

            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, "0");
            const day = String(now.getDate()).padStart(2, "0");

            const date = `${year}-${month}-${day}`;

            setToday(date);

            setDateLabel(
                now.toLocaleDateString("fr-FR", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                })
            );

            setCurrentTime(
                now.toLocaleTimeString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                })
            );
        };

        updateDateTime();

        const interval = setInterval(updateDateTime, 1000);

        return () => clearInterval(interval);
    }, []);

    function getTime() {
        return new Date().toLocaleTimeString("fr-FR", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
        });
    }

    async function markArrival() {
        if (!selectedAgent || !today || record) return;

        const time = getTime();

        const formData = new FormData();
        formData.append("id_agent", selectedAgent);
        formData.append("date_jour", today);
        formData.append("heure_arrivee", time);

        try {
            const res = await axios.post(
                `${apiUrl}/Presence/createArrive.php`,
                formData
            );

            if (res.data.success) {
                await loadPointages(today);
                setMessage(`Présence enregistrée à ${time}.`);
            } else {
                setMessage(res.data.message);
            }
        } catch (error) {
            console.error("Erreur lors de l'enregistrement :", error);
            setMessage("Impossible d'enregistrer l'arrivée.");
        }
    }

    async function markDeparture() {
        if (!record || record.heure_fin) return;

        const time = getTime();

        const formData = new FormData();
        formData.append("id_agent", selectedAgent);
        formData.append("date_jour", today);
        formData.append("heure_fin", time);

        try {
            const res = await axios.post(
                `${apiUrl}/Presence/createDepart.php`,
                formData
            );

            console.log(res.data.success)

            if (res.data.success) {
                await loadPointages(today);
                setMessage(`Départ enregistré à ${time}.`);
            } else {
                setMessage(res.data.message);
            }
        } catch (error) {
            console.error("Erreur lors de l'enregistrement du départ :", error);
            setMessage("Impossible d'enregistrer le départ.");
        }
    }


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

            setRecords(
                rows.map((r) => ({
                    ...r,
                    id_agent: r.id_agent ?? r.IdAgent,
                    date_jour: String(r.date_jour ?? r.date ?? "").slice(0, 10),
                    heure_arrivee: r.heure_arrivee ?? r.arrivee ?? null,
                    heure_fin: r.heure_fin ?? r.depart ?? null,
                    statut: r.statut ?? (
                        r.heure_fin || r.depart ? "TERMINE" : "EN_COURS"
                    ),
                }))
            );

        } catch (error) {
            console.error(
                "Erreur de chargement des pointages :",
                error.response?.data || error.message
            );

            setRecords([]);
        }
    };



    useEffect(() => {
        loadPersonnel();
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

    return (
        <div className="min-h-full bg-[#f7f8fa] p-4 md:p-7 lg:p-8 space-y-6">

            {/* EN-TÊTE */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <span className="w-1 h-5 rounded-full bg-orange-500"></span>
                        <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
                            Gestion du personnel
                        </span>
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                        Pointage des agents
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        Gérez les heures d'arrivée et de départ de vos agents.
                    </p>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl px-5 py-3 flex items-center gap-3 shadow-sm">
                    <div className="w-10 h-10 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center text-xl">
                        ◷
                    </div>
                    <div>
                        <p className="text-xs text-gray-400">
                            Heure actuelle
                        </p>
                        <p className="text-xl font-bold text-gray-900 tabular-nums">
                            {currentTime || "--:--"}
                        </p>
                    </div>
                </div>
            </div>

            {/* DATE DU JOUR */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center text-gray-700 text-xl">
                        ▦
                    </div>

                    <div>
                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">
                            Aujourd'hui
                        </p>
                        <p className="text-base font-bold text-gray-900 mt-1 capitalize">
                            {dateLabel}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    <span className="text-xs font-medium text-gray-500">
                        Journée en cours
                    </span>
                </div>
            </div>

            {/* ZONE PRINCIPALE */}
            <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">

                {/* FORMULAIRE DE POINTAGE */}
                <div className="xl:col-span-3 bg-white border border-gray-200 rounded-xl p-5 md:p-7">

                    <div className="flex items-center gap-3 mb-7">
                        <div className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center text-xl text-gray-700">
                            ◷
                        </div>

                        <div>
                            <h2 className="text-base font-bold text-gray-900">
                                Enregistrement de présence
                            </h2>
                            <p className="text-xs text-gray-400 mt-1">
                                Sélectionnez un agent pour effectuer son pointage.
                            </p>
                        </div>
                    </div>

                    {/* SÉLECTION AGENT */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Agent
                        </label>

                        <select
                            value={selectedAgent}
                            onChange={(e) => {
                                setSelectedAgent(e.target.value);
                                setMessage("");
                            }}
                            className="w-full border border-gray-200 bg-white rounded-lg px-4 py-3 text-sm text-black outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        >
                            <option value="">Sélectionner un agent</option>

                            {agents.map((a) => (
                                <option key={a.id} value={a.id}>
                                    {a.prenom} {a.nom}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* HEURES */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">

                        <div className="border border-gray-200 rounded-xl p-4">
                            <div className="flex items-center justify-between mb-3">
                                <p className="text-xs font-semibold text-gray-500">
                                    Heure d'arrivée
                                </p>
                                <span className="text-green-600 text-lg">↘</span>
                            </div>

                            <p className="text-2xl font-bold text-gray-900 tabular-nums">
                                {record?.heure_arrivee?.slice(0, 5) || "--:--"}
                            </p>

                            <p className="text-xs text-gray-400 mt-2">
                                {record?.heure_arrivee?.slice(0, 5) ? "Arrivée enregistrée" : "En attente"}
                            </p>
                        </div>

                        <div className="border border-gray-200 rounded-xl p-4">
                            <div className="flex items-center justify-between mb-3">
                                <p className="text-xs font-semibold text-gray-500">
                                    Heure de départ
                                </p>
                                <span className="text-orange-500 text-lg">↗</span>
                            </div>

                            <p className="text-2xl font-bold text-gray-900 tabular-nums">
                                {record?.heure_fin?.slice(0, 5) || "--:--"}
                            </p>

                            <p className="text-xs text-gray-400 mt-2">
                                {record?.heure_fin
                                    ? "Départ enregistré"
                                    : "En attente"}
                            </p>
                        </div>
                    </div>

                    {/* BOUTONS */}
                    <div className="space-y-3">
                        <button
                            className={`w-full bg-green-600 text-white font-semibold py-3 rounded-lg transition hover:bg-green-700 disabled:bg-gray-200 disabled:text-gray-400`}

                            type="button"
                            onClick={markArrival}
                            disabled={!selectedAgent || !!record || !today}
                        >
                            {record ? "Présence déjà enregistrée" : "✓ Marquer mon arrivée"}
                        </button>

                        <button
                            type="button"
                            className={`w-full bg-green-600 text-white font-semibold py-3 rounded-lg transition hover:bg-green-700 disabled:bg-gray-200 disabled:text-gray-400`}

                            onClick={markDeparture}
                            disabled={!record || !!record.heure_fin}
                        >
                            {record?.heure_fin
                                ? "Départ déjà enregistré"
                                : "↗ Marquer mon départ"}
                        </button>



                    {/*    <button
                            type="button"
                            className="w-full bg-green-600 text-white font-semibold py-3 rounded-lg transition hover:bg-green-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
                            onClick={markDeparture}
                            disabled={
                                !record ||
                                !!record.heure_fin ||
                                currentTime < "17:00"
                            }
                        >
                        {record?.heure_fin
                            ? "Départ déjà enregistré"
                            : currentTime < "17:00"
                                ? "Départ accessible à partir de 17h"
                                : "↗ Marquer mon départ"}
                    </button>*/}
                    </div>

                    {/* MESSAGE */}
                    {message && (
                        <div
                            className="mt-5 bg-green-50 border border-green-100 rounded-lg p-3 text-sm text-green-700 text-center">
                            ✓ {message}
                        </div>
                    )}

                    {!selectedAgent && (
                        <p className="text-xs text-gray-400 text-center mt-5">
                            Veuillez sélectionner un agent pour commencer.
                        </p>
                    )}
                </div>

                {/* RÉSUMÉ */}
                <div className="xl:col-span-2 space-y-5">

                    <div className="bg-white border border-gray-200 rounded-xl p-5">
                        <h3 className="text-sm font-bold text-gray-900">
                            Résumé de la journée
                        </h3>

                        <p className="text-xs text-gray-400 mt-1 mb-5">
                            Situation des pointages aujourd'hui.
                        </p>

                        <div className="space-y-4">

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600">
                                        ♙
                                    </div>
                                    <span className="text-sm text-gray-600">
                                        Agents enregistrés
                                    </span>
                                </div>
                                <span className="text-lg font-bold text-gray-900">
                                    {todayRecords.length}
                                </span>
                            </div>

                            <div className="h-px bg-gray-100"></div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center text-green-600">
                                        ✓
                                    </div>
                                    <span className="text-sm text-gray-600">
                                        Journées terminées
                                    </span>
                                </div>
                                <span className="text-lg font-bold text-green-600">
                                  {todayRecords.filter((r) => !r.heure_fin).length}
                                </span>
                            </div>

                            <div className="h-px bg-gray-100"></div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
                                        ◷
                                    </div>
                                    <span className="text-sm text-gray-600">
                                        En cours
                                    </span>
                                </div>
                                <span className="text-lg font-bold text-amber-600">
                                   {todayRecords.filter((r) => !r.heure_fin).length}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* INFORMATION */}
                    <div className="bg-white border border-gray-200 rounded-xl p-5">
                        <div className="flex items-center gap-2 mb-3">
                            <span className="text-orange-500 text-lg">ⓘ</span>
                            <h3 className="text-sm font-bold text-gray-900">
                                Information
                            </h3>
                        </div>

                        <p className="text-xs text-gray-500 leading-6">
                            Chaque agent doit enregistrer son arrivée au début
                            de sa journée et son départ à la fin de son service.
                            Un seul pointage est autorisé par agent et par jour.
                        </p>
                    </div>
                </div>
            </div>

            {/* HISTORIQUE */}
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

                <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                        <h2 className="text-sm font-bold text-gray-900">
                            Pointages de la journée
                        </h2>
                        <p className="text-xs text-gray-400 mt-1">
                            Liste des agents ayant effectué leur pointage.
                        </p>
                    </div>

                    <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-3 py-2 rounded-lg">
                        {todayRecords.length} agent(s)
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[550px] text-left">
                        <thead className="bg-gray-50 text-xs text-gray-500">
                        <tr>
                            <th className="px-5 py-4 font-semibold">Agent</th>
                            <th className="px-5 py-4 font-semibold">Arrivée</th>
                            <th className="px-5 py-4 font-semibold">Départ</th>
                            <th className="px-5 py-4 font-semibold">Statut</th>
                        </tr>
                        </thead>

                        <tbody>
                        {todayRecords.map((r,index) => (
                            <tr
                                key={`${r.id_agent}-${r.date_jour}-${index}`}
                                className="border-t border-gray-100 hover:bg-gray-50/70 transition"
                            >
                                <td className="px-5 py-4">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600">
                                            {getAgentName(r.id_agent)
                                                .split(" ")
                                                .map((n) => n[0])
                                                .join("")}
                                        </div>
                                        <span className="text-sm font-semibold text-gray-800">
                                               {getAgentName(r.id_agent)}
                                            </span>
                                    </div>
                                </td>

                                <td className="px-5 py-4 text-sm text-gray-600 tabular-nums">
                                    {r.heure_arrivee}
                                </td>

                                <td className="px-5 py-4 text-sm text-gray-600 tabular-nums">
                                    {r.heure_fin || "--:--"}
                                </td>

                                <td className="px-5 py-4">
                                        <span
                                            className={`text-[11px] font-semibold px-3 py-1.5 rounded-full ${
                                                r.heure_fin
                                                    ? "bg-green-50 text-green-700"
                                                    : "bg-amber-50 text-amber-700"
                                            }`}
                                        >
                                            {r.heure_fin ? "TERMINÉ" : "EN COURS"}
                                        </span>
                                </td>
                            </tr>
                        ))}

                        {todayRecords.length === 0 && (
                            <tr>
                                <td
                                    colSpan="4"
                                    className="p-10 text-center"
                                >
                                    <div className="text-3xl text-gray-300 mb-3">
                                        ◷
                                    </div>
                                    <p className="text-sm font-medium text-gray-500">
                                        Aucun pointage enregistré aujourd'hui.
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">
                                        Les pointages apparaîtront ici.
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
