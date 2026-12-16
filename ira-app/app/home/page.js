
"use client";

import {useEffect, useState} from "react";

import DashboardContent from "../../component/DashboardContent";
import AgentList from "../../component/Agent";
import PermissionList from "../../component/Permission";
import PresenceHistory from "../../component/Historique";
import axios from "axios";

import { useRouter } from "next/navigation";

const menu = [
    { name: "Dashboard", icon: "▦" },
    { name: "Agents", icon: "♙" },
    { name: "Permissions", icon: "▤" },
    { name: "Historique de présence", icon: "▦" },
];

export default function Home() {
    const [activeTab, setActiveTab] = useState("Dashboard");
    const [requests, setRequests] = useState([]);
    const [agents, setAgents] = useState([]);
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    const router = useRouter();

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



    const loadPermission=async()=>{
        try {
            const res = await axios.get(

                `${apiUrl}/Permission/getallPermission.php`
            );

            console.log(res.data.data.length)

            if (res.data.data  && res.data.data.length > 0){
                setRequests(
                    res.data.data.length);

            }   else {
                console.log("La réponse de l'API est incorrecte ou ne contient pas de données.",res);
            }
        } catch (error) {
            console.error("Une erreur s'est produite lors de la récupération des données de l'API : ", error);
        }


    };


    useEffect(() => {
        loadPersonnel();
        loadPermission();
    }, []);


    const descriptions = {
        Dashboard: `Institut de recherche Agricole • ${agents.length} agents • ${requests} demandes en attente`,
        Agents: "Gestion et suivi des agents de votre entreprise",
        Permissions: "Gestion des demandes de congés et permissions",
        "Historique de présence": "Suivi quotidien des présences et absences",
    };

    function renderContent() {
        switch (activeTab) {
            case "Dashboard":
                return <DashboardContent setActiveTab={setActiveTab} />;

            case "Agents":
                return <AgentList />;

            case "Permissions":
                return <PermissionList />;

            case "Historique de présence":
                return <PresenceHistory />;

            default:
                return <DashboardContent setActiveTab={setActiveTab} />;
        }
    }





    return (
        <div className="h-screen overflow-hidden bg-[#f7f8fa] text-gray-900 flex flex-col">
            {/* TOP HEADER */}
            <header
                className="h-[72px] bg-white border-b border-gray-200 flex items-center justify-between px-5 md:px-8 sticky top-0 z-30">

                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center">
                        <span className="text-white text-xl font-bold">P</span>
                    </div>

                    <div>
                        <h1 className="font-bold text-lg tracking-tight">
                            PresenceHub
                        </h1>
                        <p className="text-[10px] text-gray-400">
                            Gestion du personnel
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3 md:gap-5 cursor-default">
                    <span className="hidden sm:block text-[11px] text-gray-400 border rounded px-2 py-1">
                        v1.0.0
                    </span>

                    <div className="text-right">
                        <p className="text-sm font-semibold">Admin</p>
                        <p className="text-xs text-gray-400">Administrateur</p>
                    </div>

                    <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-bold">AD</div>

                    <button

                        onClick={() => {
                           // router.push("/login");
                            router.replace("../");
                        }
                        }

                        className="text-gray-500 text-xl hover:text-black"
                        title="Déconnexion">⇥
                    </button>
                </div>
            </header>

            <div className="flex flex-1 min-h-0 overflow-hidden">
                {/* SIDEBAR */}
                <aside className="hidden md:flex w-[245px] bg-white border-r border-gray-200 flex-col shrink-0">

                    <div className="px-4 py-7">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 px-3 mb-4">
                            MENU PRINCIPAL
                        </p>

                        <nav className="space-y-2">
                            {menu.map((item) => (
                                <button
                                    key={item.name}
                                    onClick={() => setActiveTab(item.name)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                                        activeTab === item.name
                                            ? "bg-black text-white shadow-sm"
                                            : "text-gray-600 hover:bg-gray-100"
                                    }`}
                                >
                                    <span className="text-lg w-5">
                                        {item.icon}
                                    </span>

                                    {item.name}

                                    {item.name === "Permissions" && (
                                        <span className={`ml-auto text-[10px] px-2 py-0.5 rounded-full ${
                                            activeTab === item.name
                                                ? "bg-white/20 text-white"
                                                : "bg-amber-100 text-amber-700"
                                        }`}>
                                            {requests}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </nav>
                    </div>

                    {/* SIDEBAR FOOTER */}
                    <div className="mt-auto p-5 border-t border-gray-100">
                        <div className="bg-gray-50 rounded-xl p-4">
                            <p className="text-xs font-semibold">
                                PresenceHub
                            </p>

                            <p className="text-[11px] text-gray-400 mt-1">
                                Gestion simplifiée de votre personnel.
                            </p>

                            <p className="text-[10px] text-gray-400 mt-4">
                                © 2026 PresenceHub
                            </p>
                        </div>
                    </div>
                </aside>

                {/* MAIN CONTENT */}
                <main className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden p-4 md:p-7 lg:p-8">

                    {/* MOBILE NAV */}
                    <div className="md:hidden flex gap-2 overflow-x-auto pb-4">
                        {menu.map((item) => (
                            <button
                                key={item.name}
                                onClick={() => setActiveTab(item.name)}
                                className={`shrink-0 px-4 py-2 rounded-lg text-xs font-semibold ${
                                    activeTab === item.name
                                        ? "bg-black text-white"
                                        : "bg-white border text-gray-600"
                                }`}
                            >
                                {item.name}
                            </button>
                        ))}
                    </div>

                    {/* PAGE TITLE */}
                    {/*<div className="flex flex-wrap justify-between items-start gap-4 mb-7">*/}

                    {/*</div>*/}

                    {/* COMPONENT DISPLAY */}
                    {/* COMPONENT DISPLAY */}
                    <div
                        className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        <div>
                            <h2 className="text-2xl font-bold tracking-tight">
                                {activeTab === "Dashboard"
                                    ? "Tableau de bord"
                                    : activeTab}
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                {descriptions[activeTab]}
                            </p>
                        </div>
                        {renderContent()}
                    </div>

                </main>
            </div>
        </div>
    );
}
