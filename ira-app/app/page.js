
"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
export default function Home() {
  const [showPassword, setShowPassword] = useState(false);

  const router = useRouter();
  const [nom, setNom] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({
    nom: false,
    password: false,
  });
  const [errorMessage, setErrorMessage] = useState("");



  const handleLogin = () => {
   // e.preventDefault();

    const nomEmpty = !nom.trim();
    const passwordEmpty = !password.trim();

    setErrors({
      nom: nomEmpty,
      password: passwordEmpty,
    });

    setErrorMessage("");

    if (nomEmpty || passwordEmpty) {
      setErrorMessage("Veuillez remplir tous les champs.");
      return;
    }

    if (nom === "Orion" && password === "78945") {
      router.replace("/home");
    } else {
      setErrors({
        nom: true,
        password: true,
      });

      setErrorMessage("Identifiant ou mot de passe incorrect.");
    }
  };





  return (
      <main className="min-h-screen bg-[#f5f6f8] flex flex-col font-sans">

        {/* CONTENT */}
        <section className="flex-1 flex items-center justify-center p-5 md:p-10">

          <div className="w-full max-w-[1000px] bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden grid md:grid-cols-2">

            {/* LEFT PANEL */}
            <div className="hidden md:flex flex-col justify-between bg-[#171717] text-white p-10 lg:p-14 relative overflow-hidden">

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-16">
                  <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center">
                    <span className="text-black font-bold text-lg">P</span>
                  </div>
                  <span className="font-semibold text-lg">
                  PresenceHub
                </span>
                </div>

                <span className="text-xs uppercase tracking-[3px] text-gray-400">
                Gestion des ressources humaines
              </span>

                <h2 className="text-4xl lg:text-5xl font-semibold leading-tight mt-6">
                  Gérez votre
                  <br/>
                  équipe en toute
                  <br/>
                  simplicité.
                </h2>

                <p className="text-gray-400 mt-6 leading-7 max-w-sm">
                  Une plateforme centralisée pour suivre les présences,
                  gérer les absences et simplifier les demandes de congés.
                </p>
              </div>

              {/* STATISTICS */}
              <div className="relative z-10 mt-16">
                <div className="grid grid-cols-2 gap-4">
                  <div className="border border-white/15 rounded-xl p-4">
                    <div className="text-gray-400 text-xs mb-2">
                      Gestion centralisée
                    </div>
                    <div className="text-lg font-semibold">
                      Présences
                    </div>
                  </div>

                  <div className="border border-white/15 rounded-xl p-4">
                    <div className="text-gray-400 text-xs mb-2">
                      Suivi simplifié
                    </div>
                    <div className="text-lg font-semibold">
                      Absences
                    </div>
                  </div>
                </div>

                <p className="text-gray-500 text-xs mt-8">
                  © PresenceHub. Tous droits réservés.
                </p>
              </div>

              {/* DECORATION */}
              <div className="absolute -right-28 top-1/3 w-72 h-72 rounded-full border border-white/10"/>
              <div className="absolute -right-16 top-[38%] w-48 h-48 rounded-full border border-white/10"/>
            </div>

            {/* RIGHT PANEL */}
            <div className="flex flex-col justify-center items-center p-7 sm:p-12 lg:p-16">
              <div className="mb-9">
                <div className="md:hidden w-11 h-11 bg-black rounded-xl flex items-center justify-center mb-8">
                  <span className="text-white text-xl font-bold">P</span>
                </div>

                <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Espace professionnel
              </span>

                <h2 className="text-3xl font-bold text-gray-900 mt-3">
                  Bienvenue !
                </h2>

                <p className="text-sm text-gray-500 mt-2">
                  Connectez-vous pour accéder à votre espace de travail.
                </p>
              </div>

              {/* LOGIN FORM */}
              <div
                  className="space-y-5"
              >

                <div>
                  <label
                      htmlFor="nom"
                      className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Nom d'utilisateur
                  </label>

                  <input
                      id="nom"
                      name="nom"
                      type="text"
                      value={nom}
                      onChange={(e) => {
                        setNom(e.target.value);
                        setErrors((prev) => ({ ...prev, nom: false }));
                        setErrorMessage("");
                      }}
                      placeholder="Votre identifiant"
                      autoComplete="username"
                      className={`w-full h-12 px-4 rounded-lg border bg-white text-sm text-gray-900 outline-none transition
            ${errors.nom
                          ? "border-red-500 focus:ring-2 focus:ring-red-100"
                          : "border-gray-200 focus:border-black focus:ring-2 focus:ring-black/5"
                      }`}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label
                        htmlFor="password"
                        className="text-sm font-medium text-gray-700"
                    >
                      Mot de passe
                    </label>

                    {/*<a*/}
                    {/*    href="/forgot-password"*/}
                    {/*    className="text-xs font-semibold text-gray-900 hover:underline"*/}
                    {/*>*/}
                    {/*  Mot de passe oublié ?*/}
                    {/*</a>*/}
                  </div>

                  <div className="relative">
                    <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setErrors((prev) => ({...prev, password: false}));
                          setErrorMessage("");
                        }}
                        placeholder="Votre mot de passe"
                        autoComplete="current-password"
                        className={`w-full h-12 px-4 pr-12 rounded-lg border bg-white text-sm text-gray-900 outline-none transition
            ${errors.password
                            ? "border-red-500 focus:ring-2 focus:ring-red-100"
                            : "border-gray-200 focus:border-black focus:ring-2 focus:ring-black/5"
                        }`}
                    />

                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-800 transition-colors"
                        aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    >
                      {showPassword ? (
                          <EyeOff size={19} strokeWidth={1.8}/>
                      ) : (
                          <Eye size={19} strokeWidth={1.8}/>
                      )}
                    </button>
                  </div>
                </div>

                {/*<div className="flex items-center gap-2">*/}
                {/*  <input*/}
                {/*      id="remember"*/}
                {/*      type="checkbox"*/}
                {/*      className="w-4 h-4 accent-black rounded"*/}
                {/*  />*/}
                {/*  /!*<label*!/*/}
                {/*  /!*    htmlFor="remember"*!/*/}
                {/*  /!*    className="text-sm text-gray-500"*!/*/}
                {/*  /!*>*!/*/}
                {/*  /!*Se souvenir de moi*!/*/}
                {/*  /!*</label>*!/*/}
                {/*</div>*/}

                {errorMessage && (
                    <p className="text-xs text-red-500 font-medium">
                      {errorMessage}
                    </p>
                )}

                <button
                   onClick={()=>{
                     handleLogin()
                   }}
                    className="w-full h-12 bg-black text-white rounded-lg text-sm font-semibold hover:bg-gray-800 transition-all flex items-center justify-center gap-3"
                >
                  Se connecter
                  <span>→</span>
                </button>

              </div>

              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"/>
                </div>
                <div className="relative flex justify-center">
                <span className="bg-white px-4 text-xs text-gray-400">
                  Accès sécurisé
                </span>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-gray-50 border border-gray-100 rounded-xl p-4">
                <div className="text-gray-500 text-lg">ⓘ</div>
                <p className="text-xs text-gray-500 leading-5">
                  Cet espace est réservé aux agents et aux responsables
                  autorisés de IRA .
                </p>
              </div>

              <p className="text-center text-xs text-gray-400 mt-10">
                © PresenceHub — Gestion du personnel
              </p>

            </div>
          </div>
        </section>
      </main>
  );
}
