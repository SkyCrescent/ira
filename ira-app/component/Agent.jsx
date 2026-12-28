"use client";
import {useEffect, useState} from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import axios from "axios";
const emptyForm = {
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    poste: "",
    code:""
};

export default function AgentList() {
    const [agents, setAgents] = useState([]);
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [submitted, setSubmitted] = useState(false);



    const apiUrl = process.env.NEXT_PUBLIC_API_URL;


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


    useEffect(() => {
        loadPersonnel();
    }, []);


    const exportAgentsPDF = async () => {
        if (filteredAgents.length === 0) {
            alert("Aucun agent à exporter.");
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

            // Couleurs
            const black = [23, 23, 23];
            const gray = [110, 110, 110];

            // Chargement du logo
            const responseLogo = await fetch("../IRA.png");

            if (!responseLogo.ok) {
                throw new Error("Impossible de charger le logo PresenceHub.");
            }

            const logoBlob = await responseLogo.blob();

            const logoData = await new Promise((resolve, reject) => {
                const reader = new FileReader();

                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;

                reader.readAsDataURL(logoBlob);
            });

            // Logo en haut à gauche
            doc.addImage(
                logoData,
                "PNG",
                14,
                10,
                32,
                34
            );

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

            // // Sous-titre centré
            // doc.setFont("helvetica", "normal");
            // doc.setFontSize(12);
            // doc.setTextColor(...gray);
            //
            // doc.text(
            //     "GESTION DU PERSONNEL",
            //     pageWidth / 2,
            //     26,
            //     { align: "center" }
            // );

            // Informations secondaires centrées
            doc.setFontSize(9);

            doc.text(
                "LISTE OFFICIELLE DES AGENTS",
                pageWidth / 2,
                34,
                { align: "center" }
            );

            doc.text(
                `Nombre total d'agents : ${filteredAgents.length}`,
                pageWidth / 2,
                40,
                { align: "center" }
            );

            doc.text(
                `Date d'exportation : ${new Date().toLocaleDateString("fr-FR")}`,
                pageWidth / 2,
                45,
                { align: "center" }
            );

            // Données du tableau
            const rows = filteredAgents.map((agent) => [
                agent.code_perso || agent.code || "-",
                agent.nom || "-",
                agent.prenom || "-",
                agent.email || "-",
                agent.numero || "-",
                agent.poste || "-",
                agent.statut || "-",
            ]);

            // Tableau
            autoTable(doc, {
                startY: 52,

                head: [[
                    "Code agent",
                    "Nom",
                    "Prénom",
                    "E-mail",
                    "Téléphone",
                    "Poste",
                    "Statut",
                ]],

                body: rows,

                theme: "grid",

                tableWidth: "auto",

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
                    0: { cellWidth: 25 },
                    1: { cellWidth: 27 },
                    2: { cellWidth: 27 },
                    3: { cellWidth: 48 },
                    4: { cellWidth: 30 },
                    5: { cellWidth: 45 },
                    6: { cellWidth: 25 },
                },

                margin: {
                    left: 14,
                    right: 14,
                    bottom: 18,
                },

                didDrawPage: () => {
                    const pageNumber = doc.internal.getCurrentPageInfo().pageNumber;
                    const totalPages = doc.internal.getNumberOfPages();

                    // Pied de page
                    doc.setDrawColor(220, 220, 220);
                    doc.line(14, pageHeight - 14, pageWidth - 14, pageHeight - 14);

                    doc.setFont("helvetica", "normal");
                    doc.setFontSize(8);
                    doc.setTextColor(130, 130, 130);

                    doc.text(
                        "Gestion du personnel",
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
            doc.save(
                `IRAHub_Agents_${new Date().toISOString().slice(0, 10)}.pdf`
            );

        } catch (error) {
            console.error("Erreur lors de la génération du PDF :", error);
            alert("Impossible de générer le PDF. Vérifiez notamment le logo.");
        }
    };


    const filteredAgents = agents.filter((agent) =>
        `${agent.nom} ${agent.prenom} ${agent.email} ${agent.poste}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    function openForm(agent = null) {
        setSubmitted(false);
        setEditing(agent);

        setForm(agent ? {
            nom: agent.nom || "",
            prenom: agent.prenom || "",
            email: agent.email || "",
            telephone: agent.numero || "",
            poste: agent.poste || "",
            code: agent.code_perso || agent.code || ""
        } : emptyForm);

        setShowForm(true);
    }


    const getInputClass = (key) => {
        const isEmpty = !String(form[key] ?? "").trim();

        return `w-full border rounded-xl px-4 py-3 text-sm outline-none transition
        ${
            submitted && isEmpty
                ? "border-red-500 bg-red-50 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                : "border-gray-200 bg-gray-50 focus:bg-white focus:border-black focus:ring-2 focus:ring-black/5"
        }`;
    };

// Nom, prénom et poste : lettres, chiffres et espaces
    const cleanText = (value) =>
        value.replace(/[^\p{L}\p{N}\s]/gu, "");

// Code agent : lettres, chiffres et tiret
    const cleanCode = (value) =>
        value.replace(/[^\p{L}\p{N}-]/gu, "").toUpperCase();

// Téléphone : chiffres, espaces et /
    const cleanPhone = (value) =>
        value.replace(/[^0-9/ ]/g, "");

// Email : lettres, chiffres, @, point et é
    const cleanEmail = (value) =>
        value.replace(/[^a-zA-Z0-9éÉ@.]/g, "");


    const addAgent = async () => {
        try {

          //  console.log(form);
           // return;

            const code_perso = form.code.trim().toUpperCase();

            const codeExiste = agents.some(
                (a) =>
                    a.code_perso?.toUpperCase() === code_perso ||
                    a.code?.toUpperCase() === code_perso
            );
            if (codeExiste) {
                alert("Ce code agent est déjà utilisé.");
                return;
            }


            const formData = new FormData();
            formData.append('code_perso', code_perso);
            formData.append('nom', form.nom.trim());
            formData.append('prenom', form.prenom.trim(),);
            formData.append('email', form.email.trim());
            formData.append('numero', form.telephone.trim() );
            formData.append('poste', form.poste.trim());
            formData.append('statut', "Actif");

            //formData.append('etat', values.etat); // Assurez-vous que le champ fichier a le bon nom

            // Effectuez la requête HTTP en utilisant Axios
            const response = await axios.post(`${apiUrl}/agents/createAgents.php`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            // const data = {
            //     code_perso,
            //     nom: form.nom.trim(),
            //     prenom: form.prenom.trim(),
            //     email: form.email.trim(),
            //     numero: form.telephone.trim(),
            //     poste: form.poste.trim(),
            // };
            //
            // const res = await axios.post(
            //     `${apiUrl}/agents/createAgents.php`,
            //     data
            // );

            if (response.data.success === false) {
                alert(response.data.message || "Impossible d'ajouter cet agent.");
                return;
            }

//            alert("Agent ajouté avec succès !");

            // Actualiser la liste depuis la base de données
            await loadPersonnel();
            setSubmitted(false);
            setShowForm(false);
            setEditing(null);
            setForm(emptyForm);

        } catch (error) {
            console.error("Erreur lors de l'ajout de l'agent :", error);

            alert(
                error.response?.data?.message ||
                "Une erreur est survenue lors de l'ajout de l'agent."
            );
        }
    };


    const updateAgent = async () => {
        try {
            const code_perso = form.code.trim().toUpperCase();

            // Vérifier si le code est déjà utilisé par un autre agent
            const codeExiste = agents.some(
                (a) =>
                    a.id !== editing.id &&
                    (
                        a.code_perso?.toUpperCase() === code_perso ||
                        a.code?.toUpperCase() === code_perso
                    )
            );

            if (codeExiste) {
                alert("Ce code agent est déjà utilisé.");
                return;
            }

            const formData = new FormData();

            formData.append("id", editing.id);
            formData.append("code_perso", code_perso);
            formData.append("nom", form.nom.trim());
            formData.append("prenom", form.prenom.trim());
            formData.append("email", form.email.trim());
            formData.append("numero", form.telephone.trim());
            formData.append("poste", form.poste.trim());

            const response = await axios.post(
                `${apiUrl}/agents/updateAgents.php`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            if (response.data.success === false) {
                alert(response.data.message || "Impossible de modifier cet agent.");
                return;
            }

            await loadPersonnel();

            setSubmitted(false);
            setShowForm(false);
            setEditing(null);
            setForm(emptyForm);

           // alert("Agent modifié avec succès !");

        } catch (error) {
            console.error("Erreur lors de la modification de l'agent :", error);

            alert(
                error.response?.data?.message ||
                "Une erreur est survenue lors de la modification de l'agent."
            );
        }
    };


    async function handleSubmit(e) {
        //e.preventDefault();

        setSubmitted(true);

        // Vérifier que tous les champs sont remplis
        const champsVides = Object.values(form).some(
            (value) => !String(value).trim()
        );

        if (champsVides) {
            return;
        }

        // Vérifier le format de l'adresse email
        const emailRegex = /^[a-zA-Z0-9éÉ]+@[a-zA-Z0-9éÉ]+\.[a-zA-Z0-9éÉ]+$/;

        if (!emailRegex.test(form.email)) {
            alert("Veuillez saisir une adresse e-mail valide.");
            return;
        }

        if (editing) {
            // // Modification locale pour le moment
            // setAgents((prev) =>
            //     prev.map((a) =>
            //         a.id === editing.id ? { ...a, ...form } : a
            //     )
            // );
            //
            // setShowForm(false);
            // setEditing(null);
            // setForm(emptyForm);
            // setSubmitted(false);

          await  updateAgent();

        } else {
            await addAgent();
        }
    }

    async function deleteAgent(id) {
        if (window.confirm("Voulez-vous vraiment supprimer cet agent ?")) {
            try {
                const formData = new FormData();

                formData.append("id", id);

                const response = await axios.post(
                    `${apiUrl}/agents/deleteAgents.php`,
                    formData,
                    {
                        headers: {
                            "Content-Type": "multipart/form-data",
                        },
                    }
                );

                if (response.data.success === false) {
                    alert(response.data.message || "Impossible de supprimer cet agent.");
                    return;
                }

                await loadPersonnel();

              //  alert("Agent supprimé avec succès !");

            } catch (error) {
                console.error("Erreur lors de la suppression :", error);
                alert(
                    error.response?.data?.message ||
                    "Une erreur est survenue lors de la suppression."
                );
            }
        }
    }


    return (
        <div className="space-y-6">

            <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                    {/*<h3 className="text-lg font-bold">Liste des agents</h3>*/}
                    <p className="text-sm text-gray-500">
                        Gérez les membres de votre entreprise.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">

                    <button
                        type="button"
                        onClick={exportAgentsPDF}
                        disabled={filteredAgents.length === 0}
                        className="flex items-center gap-2 border border-gray-200 bg-white text-gray-700 px-4 py-3 rounded-lg text-sm font-semibold hover:bg-gray-50 transition disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <span>↓</span>
                        Exporter en PDF
                    </button>

                    <button
                        type="button"
                        onClick={() => openForm()}
                        className="bg-black text-white px-4 py-3 rounded-lg text-sm font-semibold hover:bg-gray-800"
                    >
                        + Ajouter un agent
                    </button>

                </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap gap-3 justify-between">
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Rechercher un agent..."
                    className="border rounded-lg px-4 py-2.5 text-sm w-full sm:max-w-sm outline-none focus:border-black"
                />
                <span className="text-sm text-gray-500 self-center">
          {filteredAgents.length} agent(s)
        </span>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[700px]">
                        <thead className="bg-gray-50 text-xs text-gray-500">
                        <tr>
                            <th className="p-4 font-semibold">Agent</th>
                            <th className="p-4 font-semibold">Téléphone</th>
                            <th className="p-4 font-semibold">Poste</th>
                            <th className="p-4 font-semibold">Statut</th>
                            <th className="p-4 font-semibold text-right">Actions</th>
                        </tr>
                        </thead>

                        <tbody>
                        {filteredAgents.map((agent) => (
                            <tr key={agent.id} className="border-t border-gray-100 hover:bg-gray-50/70">
                                <td className="p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-600 text-xs">
                                            {agent.prenom[0]}{agent.nom[0]}
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold">
                                                {agent.prenom} {agent.nom}
                                            </p>
                                            <p className="text-xs text-gray-400">{agent.email}</p>
                                        </div>
                                    </div>
                                </td>

                                <td className="p-4 text-sm text-gray-600">{agent.numero}</td>
                                <td className="p-4 text-sm text-gray-600">{agent.poste}</td>

                                <td className="p-4">
                  <span className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs ${
                      agent.statut?.toLowerCase() === "actif"
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                  }`}>
    <span className={`w-2 h-2 rounded-full ${
        agent.statut?.toLowerCase() === "actif"
            ? "bg-green-500"
            : "bg-red-500"
    }`}></span>

                      {agent.statut}
</span>
                                </td>

                                <td className="p-4">
                                    <div className="flex justify-end gap-2">
                                        <button
                                            onClick={() => openForm(agent)}
                                            className="border rounded-lg px-3 py-2 text-xs hover:bg-gray-100"
                                        >
                                            Modifier
                                        </button>
                                        <button
                                            onClick={() => deleteAgent(agent.id)}
                                            className="border border-red-100 text-red-600 rounded-lg px-3 py-2 text-xs hover:bg-red-50"
                                        >
                                            Supprimer
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {filteredAgents.length === 0 && (
                            <tr>
                                <td colSpan="5" className="text-center p-10 text-sm text-gray-400">
                                    Aucun agent trouvé.
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showForm && (

                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-300">
                    <div
                        className="bg-white rounded-2xl w-full max-w-xl p-6 sm:p-7 max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in-95 slide-in-from-bottom-4 duration-300">

                        {/* En-tête */}
                        <div className="flex justify-between items-center mb-7">
                            <div>
                                <h3 className="font-bold text-xl text-gray-900">
                                    {editing ? "Modifier l'agent" : "Nouvel agent"}
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    {editing
                                        ? "Modifiez les informations de cet agent."
                                        : "Renseignez les informations du nouvel agent."}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-black transition text-xl"
                            >
                                ×
                            </button>
                        </div>

                        <div className="space-y-5">

                            {/* Prénom et Nom */}
                            <div className="grid grid-cols-[40fr_60fr] gap-3">
                                {[
                                    ["nom", "Nom"],
                                    ["prenom", "Prénom"],
                                ].map(([key, label]) => (
                                    <div key={key}>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            {label}
                                        </label>
                                        <input
                                            required
                                            type="text"
                                            value={form[key]}
                                            // onChange={(e) =>
                                            //     setForm({...form, [key]: e.target.value})
                                            // }
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    [key]: cleanText(e.target.value)
                                                })
                                            }
                                            placeholder={label}
                                            className={getInputClass(key)}
                                        />
                                    </div>
                                ))}
                            </div>



                            {/* Code agent */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Code agent
                                </label>

                                <input
                                    required
                                    type="text"
                                    value={form.code}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            code: cleanCode(e.target.value)
                                        })
                                    }
                                    placeholder="Ex : AGT-001"
                                    className={getInputClass("code")}
                                />

                                <p className="text-xs text-gray-400 mt-1">
                                    Identifiant unique attribué à chaque agent.
                                </p>
                            </div>

                            {/* Email */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Adresse e-mail
                                </label>
                                <input
                                    required
                                    type="email"
                                    value={form.email}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            email: cleanEmail(e.target.value)
                                        })
                                    }
                                    placeholder="exemple@email.com"
                                    className={getInputClass("email")}
                                />
                            </div>

                            {/* Téléphone et Poste */}
                            <div className="grid grid-cols-[40fr_60fr] gap-3">
                                {[
                                    ["telephone", "Téléphone"],
                                    ["poste", "Poste occupé"],
                                ].map(([key, label]) => (
                                    <div key={key}>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            {label}
                                        </label>
                                        <input
                                            required
                                            type="text"
                                            value={form[key]}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    [key]: key === "telephone"
                                                        ? cleanPhone(e.target.value)
                                                        : cleanText(e.target.value)
                                                })
                                            }
                                            placeholder={label}
                                            className={getInputClass(key)}
                                        />
                                    </div>
                                ))}
                            </div>

                            {/* Boutons */}
                            <div className="flex gap-3 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="flex-1 border border-gray-200 text-gray-600 rounded-xl py-3 text-sm font-semibold hover:bg-gray-50 transition"
                                >
                                    Annuler
                                </button>

                                <button
                                    onClick={()=>{
                                        handleSubmit();
                                    }}
                                    className="flex-1 bg-black text-white rounded-xl py-3 text-sm font-semibold hover:bg-gray-800 active:scale-[0.98] transition"
                                >
                                    {editing ? "Enregistrer" : "Ajouter l'agent"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

            )}
        </div>
    );
}
