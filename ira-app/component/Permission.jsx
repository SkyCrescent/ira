
"use client";

import {useEffect, useState} from "react";
import axios from "axios";

const initialRequests = [
    { id: 1, agent: "Marie Dupont", motif: "Congé annuel", debut: "2026-12-02", fin: "2026-12-05", statut: "EN_ATTENTE", description: "Congé familial" },
    { id: 2, agent: "Paul Bernard", motif: "Permission", debut: "2026-12-03", fin: "2026-12-03", statut: "EN_ATTENTE", description: "Rendez-vous personnel" },
    { id: 3, agent: "Sophie Laurent", motif: "Maladie", debut: "2026-12-04", fin: "2026-12-05", statut: "ACCEPTEE", description: "Repos médical" },
    { id: 4, agent: "Jean Martin", motif: "Absence exceptionnelle", debut: "2026-11-20", fin: "2026-11-20", statut: "REFUSEE", description: "Demande exceptionnelle" },
];

export default function PermissionList() {
    const [requests, setRequests] = useState([]);
    const [filter, setFilter] = useState("TOUS");
    const [selected, setSelected] = useState(null);
    const [agents, setAgents] = useState([]);
    const [showForm, setShowForm] = useState(false);







    const [isEditing, setIsEditing] = useState(false);
    const [editingId, setEditingId] = useState(null);


    const [form, setForm] = useState({
        agentId: "",
        motif: "",
        debut: "",
        fin: "",
        description: "",
        statut: "EN_ATTENTE",

    });

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;


    const filtered = requests.filter((r) =>
        filter === "TOUS" ? true : r.statut === filter
    );

    function updateStatus(id, statut) {
        setRequests((prev) =>
            prev.map((r) => r.id === id ? { ...r, statut } : r)
        );
        setSelected(null);
    }

    const statusStyles = {
        EN_ATTENTE: {
            badge: "bg-amber-50 text-amber-700",
            dot: "bg-amber-500",
            label: "En attente",
        },
        ACCEPTEE: {
            badge: "bg-green-50 text-green-700",
            dot: "bg-green-500",
            label: "Acceptée",
        },
        REFUSEE: {
            badge: "bg-red-50 text-red-700",
            dot: "bg-red-500",
            label: "Refusée",
        },
    };

    const stats = [
        {
            label: "Total des demandes",
            value: requests.length,
            icon: "▤",
            color: "bg-blue-50 text-blue-600",
        },
        {
            label: "En attente",
            value: requests.filter(r => r.statut === "EN_ATTENTE").length,
            icon: "◷",
            color: "bg-amber-50 text-amber-600",
        },
        {
            label: "Demandes acceptées",
            value: requests.filter(r => r.statut === "ACCEPTEE").length,
            icon: "✓",
            color: "bg-green-50 text-green-600",
        },
    ];

    const formatDate = (date) => {
        if (!date) return "—";
        return new Date(`${date}T00:00:00`).toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };







    const addPermission2  = async () => {

        // console.log(form)
        // return
        try {

            if (
            !form.agentId.trim() ||
            !form.motif.trim() ||
            !form.debut ||
            !form.fin
        ) {
            alert("Veuillez remplir tous les champs obligatoires.");
            return;
        }

        if (form.fin < form.debut) {
            alert("La date de fin doit être postérieure à la date de début.");
            return;
        }

            //
            const newPermission = {
                id: Date.now(),
                agent: form.agent.trim(),
                motif: form.motif,
                debut: form.debut,
                fin: form.fin,
                description: form.description.trim(),
                statut: form.statut,
            };

            const formData = new FormData();
            formData.append('id_agent', form.agentId);
            formData.append('motif', form.motif.trim());
            formData.append('date_debut', form.debut,);
            formData.append('date_fin', form.fin);
            formData.append('description', form.description.trim() );
            formData.append('statut', form.statut.trim());

            // Effectuez la requête HTTP en utilisant Axios
            const response = await axios.post(`${apiUrl}/Permission/createNewPermission.php`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success === false) {
                alert(response.data.message || "Impossible d'ajouter cet agent.");
                return;
            }



     //   setRequests((prev) => [newPermission, ...prev]);

        setForm({
            agentId: "",
            motif: "",
            debut: "",
            fin: "",
            description: "",
            statut: "EN_ATTENTE",
        });

        setShowForm(false);

        } catch (error) {
            console.error("Erreur lors de l'ajout de l'agent :", error);

            alert(
                error.response?.data?.message ||
                "Une erreur est survenue lors de l'ajout de l'agent."
            );
        }
    }



    const savePermission = async () => {
        try {
            if (
                !form.agentId ||
                !form.motif?.trim() ||
                !form.debut ||
                !form.fin
            ) {
                alert("Veuillez remplir tous les champs obligatoires.");
                return;
            }

            if (form.fin < form.debut) {
                alert("La date de fin doit être postérieure à la date de début.");
                return;
            }

            const formData = new FormData();

            if (isEditing) {
                formData.append("id", editingId);
            }

            formData.append("id_agent", form.agentId);
            formData.append("motif", form.motif.trim());
            formData.append("date_debut", form.debut);
            formData.append("date_fin", form.fin);
            formData.append("description", form.description?.trim() || "");
            formData.append("statut", form.statut);

            const endpoint = isEditing
                ? "updatePermission.php"
                : "createNewPermission.php";

            const response = await axios.post(
                `${apiUrl}/Permission/${endpoint}`,
                formData
            );

            if (response.data.success === false) {
                alert(response.data.message || "Une erreur est survenue.");
                return;
            }

            alert(
                isEditing
                    ? "Permission modifiée avec succès."
                    : "Permission ajoutée avec succès."
            );

            resetForm();
            setShowForm(false);
            await loadPermission();

        } catch (error) {
            console.error("Erreur lors de l'enregistrement :", error);

            alert(
                error.response?.data?.message ||
                "Une erreur est survenue lors de l'enregistrement."
            );
        }
    };

    const addPermission = async () => {
        try {
            // Vérification des champs obligatoires
            if (
                !form.agentId ||
                !form.motif?.trim() ||
                !form.debut ||
                !form.fin
            ) {
                alert("Veuillez remplir tous les champs obligatoires.");
                return;
            }

            // Vérification des dates
            if (form.fin < form.debut) {
                alert("La date de fin doit être postérieure à la date de début.");
                return;
            }

            // Récupérer l'agent sélectionné
            const selectedAgent = agents.find(
                (agent) => String(agent.id) === String(form.agentId)
            );

            if (!selectedAgent) {
                alert("Agent introuvable.");
                return;
            }

            const formData = new FormData();

            formData.append("id_agent", form.agentId);
            formData.append("motif", form.motif.trim());
            formData.append("date_debut", form.debut);
            formData.append("date_fin", form.fin);
            formData.append("description", form.description?.trim());
            formData.append("statut", form.statut);

            const response = await axios.post(
                `${apiUrl}/Permission/createNewPermission.php`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            if (response.data.success === false) {
                alert(response.data.message || "Impossible d'ajouter cette permission.");
                return;
            }

            alert("Permission ajoutée avec succès.");

            // Réinitialisation du formulaire
            setForm({
                agentId: "",
                motif: "",
                debut: "",
                fin: "",
                description: "",
                statut: "EN_ATTENTE",
            });
            resetForm();
            setShowForm(false);

            // Actualiser la liste si tu disposes d'une fonction de chargement
            // await loadPermissions();

        } catch (error) {
            console.error("Erreur lors de l'ajout de la permission :", error);

            alert(
                error.response?.data?.message ||
                "Une erreur est survenue lors de l'ajout de la permission."
            );
        }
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


    useEffect(() => {
        const loadData = async () => {
            await Promise.all([
                loadPermission(),
                loadPersonnel()
            ]);
        };

        loadData();
    }, []);

    const resetForm = () => {
        setForm({
            agentId: "",
            motif: "",
            debut: "",
            fin: "",
            description: "",
            statut: "EN_ATTENTE",
        });

        setIsEditing(false);
        setEditingId(null);
    };

    const handleEdit = (permission) => {
        setEditingId(permission.id);
        setIsEditing(true);

        setForm({
            agentId: String(permission.id_agent || ""),
            motif: permission.motif || "",
            debut: permission.debut || "",
            fin: permission.fin || "",
            description: permission.description || "",
            statut: permission.statut || "EN_ATTENTE",
        });

        setShowForm(true);
    };

    const deletePermission = async (id) => {
        if (!window.confirm("Voulez-vous vraiment supprimer cette permission ?")) {
            return;
        }

        try {
            const formData = new FormData();
            formData.append("id", id);

            const response = await axios.post(
                `${apiUrl}/Permission/deletePermission.php`,
                formData
            );

            if (response.data.success === false) {
                alert(response.data.message || "La suppression a échoué.");
                return;
            }

            alert("Permission supprimée avec succès.");
            await loadPermission();

        } catch (error) {
            console.error("Erreur lors de la suppression :", error);
            alert(
                error.response?.data?.message ||
                "Impossible de supprimer cette permission."
            );
        }
    };



    return (
        <div className="space-y-6">

            {/* En-tête */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                    {/*<h3 className="text-xl font-bold text-gray-900">*/}
                    {/*    Gestion des permissions*/}
                    {/*</h3>*/}
                    <p className="text-sm text-gray-500 mt-1">
                        Consultez et traitez les demandes des agents.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="text-xs text-gray-500 bg-white border rounded-lg px-3 py-2">
                        {requests.length} demande(s)
                    </div>

                    <button
                        onClick={() => setShowForm(true)}
                        className="bg-gray-900 text-white px-4 py-3 rounded-xl text-sm font-semibold hover:bg-black transition"
                    >
                        + Accorder une permission
                    </button>
                </div>
            </div>

            {/* Statistiques */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {stats.map((stat) => (
                    <div
                        key={stat.label}
                        className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition"
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-gray-500 font-medium">
                                {stat.label}
                            </p>
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${stat.color}`}>
                                {stat.icon}
                            </div>
                        </div>

                        <p className="text-3xl font-bold text-gray-900 mt-4">
                            {stat.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* Filtres */}
            <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h4 className="text-sm font-bold text-gray-800">
                            Liste des demandes
                        </h4>
                        <p className="text-xs text-gray-400 mt-1">
                            Filtrez les demandes selon leur état.
                        </p>
                    </div>

                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="w-full sm:w-64 border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-black transition"
                    >
                        <option value="TOUS">Toutes les demandes</option>
                        <option value="EN_ATTENTE">En attente</option>
                        <option value="ACCEPTEE">Acceptées</option>
                        <option value="REFUSEE">Refusées</option>
                    </select>
                </div>
            </div>

            {/* Tableau */}
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[750px] text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                        <tr className="text-xs text-gray-500 uppercase tracking-wide">
                            <th className="px-6 py-4 font-semibold">Agent</th>
                            <th className="px-6 py-4 font-semibold">Motif</th>
                            <th className="px-6 py-4 font-semibold">Période</th>
                            <th className="px-6 py-4 font-semibold">Statut</th>
                            <th className="px-6 py-4 font-semibold text-right">Actions</th>
                        </tr>
                        </thead>

                        <tbody>
                        {filtered.map((r) => {
                            const status = statusStyles[r.statut];

                            return (
                                <tr
                                    key={r.id}
                                    className="border-b border-gray-50 hover:bg-gray-50/70 transition"
                                >
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="w-10 h-10 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-sm">
                                                {getAgentName(r.id_agent)
                                                    .split(" ")
                                                    .map(n => n[0])
                                                    .join("")
                                                    .slice(0, 2)
                                                    .toUpperCase()}
                                            </div>

                                            <span className="text-sm font-semibold text-gray-800">
                                                {getAgentName(r.id_agent)}
                                            </span>
                                        </div>
                                    </td>

                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {r.motif}
                                    </td>

                                    <td className="px-6 py-4">
                                        <div className="text-xs text-gray-600">
                                            <p>{formatDate(r.date_debut)}</p>
                                            {r.date_debut !== r.date_fin && (
                                                <p className="text-gray-400 mt-1">
                                                    au {formatDate(r.date_fin)}
                                                </p>
                                            )}
                                        </div>
                                    </td>

                                    <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${status?.badge || "bg-gray-100 text-gray-600"}`}>
                                                <span
                                                    className={`w-2 h-2 rounded-full ${status?.dot || "bg-gray-400"}`}></span>
                                                {status?.label || r.statut}
                                            </span>
                                    </td>

                                    <td className="px-6 py-4">
                                        <div className="flex justify-end items-center gap-2">

                                            <button
                                                onClick={() => setSelected(r)}
                                                className="border border-gray-200 rounded-lg px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100 transition"
                                            >
                                                Voir
                                            </button>

                                            <button
                                                onClick={() => handleEdit(r)}
                                                className="border border-blue-200 bg-blue-50 text-blue-600 rounded-lg px-3 py-2 text-xs font-medium hover:bg-blue-600 hover:text-white transition"
                                            >
                                                Modifier
                                            </button>

                                            <button
                                                onClick={() => deletePermission(r.id)}
                                                className="border border-red-200 bg-red-50 text-red-600 rounded-lg px-3 py-2 text-xs font-medium hover:bg-red-600 hover:text-white transition"
                                            >
                                                Supprimer
                                            </button>

                                        </div>
                                    </td>
                                </tr>
                            );
                        })}

                        {filtered.length === 0 && (
                            <tr>
                                <td colSpan="5" className="p-12 text-center">
                                    <div className="text-gray-300 text-3xl mb-3">▤</div>
                                    <p className="text-sm font-semibold text-gray-600">
                                        Aucune demande trouvée
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">
                                        Aucune demande ne correspond à ce filtre.
                                    </p>
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>

                <div className="px-6 py-4 bg-gray-50/70 text-xs text-gray-400">
                    Affichage de {filtered.length} demande(s) sur {requests.length}
                </div>
            </div>

            {/* Modal détails */}
            {selected && (
                <div
                    className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={() => setSelected(null)}
                >
                    <div
                        className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* En-tête modal */}
                        <div className="flex items-center justify-between p-6 border-b border-gray-100">
                            <div>
                                <h3 className="font-bold text-lg text-gray-900">
                                    Détail de la demande
                                </h3>
                                <p className="text-xs text-gray-400 mt-1">
                                    Informations sur la permission
                                </p>
                            </div>

                            <button
                                onClick={() => setSelected(null)}
                                className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 text-xl transition"
                            >
                                ×
                            </button>
                        </div>

                        <div className="p-6 space-y-5">

                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold">
                                    {(selected.agent || "Agent inconnu")
                                        .split(" ")
                                        .map(n => n[0])
                                        .join("")
                                        .slice(0, 2)
                                        .toUpperCase()}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-900">
                                        {selected.agent}
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        Agent
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-xs text-gray-400 mb-2">Motif</p>
                                    <p className="text-sm font-semibold text-gray-800">
                                        {selected.motif}
                                    </p>
                                </div>

                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-xs text-gray-400 mb-2">Statut</p>
                                    <span className={`inline-flex items-center gap-2 text-xs font-medium ${statusStyles[selected.statut]?.badge} px-2 py-1 rounded-full`}>
                                        <span className={`w-2 h-2 rounded-full ${statusStyles[selected.statut]?.dot}`}></span>
                                        {statusStyles[selected.statut]?.label}
                                    </span>
                                </div>
                            </div>

                            <div className="bg-gray-50 rounded-xl p-4">
                                <p className="text-xs text-gray-400 mb-3">Période demandée</p>
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-xs text-gray-400">Début</p>
                                        <p className="text-sm font-semibold text-gray-800 mt-1">
                                            {formatDate(selected.date_debut)}
                                        </p>
                                    </div>

                                    <div className="text-gray-300">→</div>

                                    <div>
                                        <p className="text-xs text-gray-400">Fin</p>
                                        <p className="text-sm font-semibold text-gray-800 mt-1">
                                            {formatDate(selected.date_fin)}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-50 rounded-xl p-4">
                                <p className="text-xs text-gray-400 mb-2">
                                    Description
                                </p>
                                <p className="text-sm text-gray-700 leading-relaxed">
                                    {selected.description || "Aucune description fournie."}
                                </p>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="p-6 pt-0">
                            {selected.statut === "EN_ATTENTE" ? (
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => updateStatus(selected.id, "REFUSEE")}
                                        className="flex-1 border border-red-200 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-xl py-3 text-sm font-semibold transition"
                                    >
                                        Refuser
                                    </button>

                                    <button
                                        onClick={() => updateStatus(selected.id, "ACCEPTEE")}
                                        className="flex-1 bg-gray-900 text-white hover:bg-black rounded-xl py-3 text-sm font-semibold transition"
                                    >
                                        Accepter
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setSelected(null)}
                                    className="w-full bg-gray-900 text-white hover:bg-black rounded-xl py-3 text-sm font-semibold transition"
                                >
                                    Fermer
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}





            {showForm && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">

                        <div className="flex justify-between items-center p-6 border-b border-gray-100">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">
                                    {isEditing ? "Modifier une permission" : "Attribuer une permission"}
                                </h3>
                                <p className="text-xs text-gray-400 mt-1">
                                    Renseignez les informations de l'agent.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowForm(false);
                                    resetForm();
                                }}
                                className="w-9 h-9 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 text-xl"
                            >
                                ×
                            </button>
                        </div>

                        <div className="p-6 space-y-4">

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Sélectionner un agent
                                </label>

                                <select
                                    value={form.agentId}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            agentId: e.target.value,
                                        })
                                    }
                                    required
                                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500"
                                >
                                    <option value="">Choisir un agent</option>

                                    {agents.map((agent) => (
                                        <option key={agent.id} value={agent.id}>
                                            {agent.prenom} {agent.nom}
                                        </option>
                                    ))}

                                    {agents.length === 0 && (
                                        <p className="text-xs text-red-500 mt-2">
                                            Aucun agent disponible. Vérifie le chargement des agents.
                                        </p>
                                    )}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-2">
                                    Motif *
                                </label>
                                <select
                                    value={form.motif}
                                    onChange={(e) =>
                                        setForm({...form, motif: e.target.value})
                                    }
                                    className="w-full border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-black"
                                    required
                                >
                                    <option value="">Choisir un motif</option>
                                    <option value="Permission">Permission</option>
                                    <option value="Congé annuel">Congé annuel</option>
                                    <option value="Maladie">Maladie</option>
                                    <option value="Absence exceptionnelle">Absence exceptionnelle</option>
                                    <option value="Autre">Autre</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 mb-2">
                                        Date de début *
                                    </label>
                                    <input
                                        type="date"
                                        value={form.debut}
                                        onChange={(e) =>
                                            setForm({...form, debut: e.target.value})
                                        }
                                        className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-3 text-sm outline-none focus:bg-white focus:border-black"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-gray-500 mb-2">
                                        Date de fin *
                                    </label>
                                    <input
                                        type="date"
                                        min={form.debut || undefined}
                                        value={form.fin}
                                        onChange={(e) =>
                                            setForm({...form, fin: e.target.value})
                                        }
                                        className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-3 text-sm outline-none focus:bg-white focus:border-black"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-2">
                                    Description
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.description}
                                    onChange={(e) =>
                                        setForm({...form, description: e.target.value})
                                    }
                                    placeholder="Précisez la raison de la permission..."
                                    className="w-full border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm outline-none resize-none focus:bg-white focus:border-black"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-2">
                                    Décision / statut *
                                </label>
                                <select
                                    value={form.statut}
                                    onChange={(e) =>
                                        setForm({...form, statut: e.target.value})
                                    }
                                    className="w-full border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-black"
                                >
                                    <option value="EN_ATTENTE">En attente de validation</option>
                                    <option value="ACCEPTEE">Accepter la permission</option>
                                    <option value="REFUSEE">Refuser la permission</option>
                                </select>
                            </div>

                            <div className="flex gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="flex-1 border border-gray-200 text-gray-600 rounded-xl py-3 text-sm font-semibold hover:bg-gray-50"
                                >
                                    Annuler
                                </button>

                                {/*<button*/}
                                {/*    onClick={()=>{*/}
                                {/*        addPermission();*/}
                                {/*    }}*/}
                                {/*    className="flex-1 bg-gray-900 text-white rounded-xl py-3 text-sm font-semibold hover:bg-black transition"*/}
                                {/*>*/}
                                {/*    Enregistrer*/}
                                {/*</button>*/}
                                <button
                                    type="button"
                                    onClick={savePermission}
                                    className="flex-1 bg-gray-900 text-white rounded-xl py-3 text-sm font-semibold hover:bg-black transition"
                                >
                                    {isEditing ? "Enregistrer les modifications" : "Enregistrer"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
