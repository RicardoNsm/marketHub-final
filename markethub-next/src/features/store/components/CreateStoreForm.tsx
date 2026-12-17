"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, BadgeCheck, Bolt, Eye, Headphones, Heart, Home, ImagePlus, Layers, Rocket, ShieldCheck, ShoppingBag, Star, Store, UploadCloud, X } from "lucide-react";
import { ApiRequestError, createCurrentStore, uploadCurrentStoreMedia } from "@/lib/stores";

type SelectedImage = { file: File; url: string };
const acceptedTypes = ["image/png", "image/jpeg", "image/webp"];

function ImagePicker({ label, help, image, maxSize, onChange, onRemove, round = false }: {
  label: string; help: string; image: SelectedImage | null; maxSize: number;
  onChange: (file: File) => void; onRemove: () => void; round?: boolean;
}) {
  const [error, setError] = useState("");
  function acceptFile(file?: File) {
    if (!file) return;
    if (!acceptedTypes.includes(file.type)) { setError("Use um arquivo PNG, JPG ou WEBP."); return; }
    if (file.size > maxSize * 1024 * 1024) { setError(`O arquivo deve ter no máximo ${maxSize} MB.`); return; }
    setError("");
    onChange(file);
  }
  function selectFile(event: ChangeEvent<HTMLInputElement>) {
    acceptFile(event.target.files?.[0]);
    event.target.value = "";
  }
  return <div>
    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900"><span>{label}</span><span className="text-slate-400" title={help}>ⓘ</span></div>
    <div className="flex items-center gap-3">
      <label onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); acceptFile(event.dataTransfer.files[0]); }} className={`flex min-h-[82px] flex-1 cursor-pointer items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-3 text-center transition hover:border-violet-400 hover:bg-violet-50/50 ${round ? "min-w-0" : ""}`}>
        {image ? <Image src={image.url} alt={`Prévia ${label.toLowerCase()}`} width={600} height={100} unoptimized className={`h-14 w-full object-cover ${round ? "hidden" : "rounded-lg"}`} /> : <>
          {round ? <UploadCloud className="h-7 w-7 shrink-0 text-violet-600" /> : <ImagePlus className="h-7 w-7 shrink-0 text-violet-600" />}
          <span className="text-left text-sm text-slate-700">Clique para enviar ou arraste {round ? "uma imagem" : "o banner"}<small className="mt-1 block text-xs text-slate-500">{help}</small></span>
        </>}
        {image && <span className="text-sm font-medium text-violet-700">Substituir {label.toLowerCase()}</span>}
        <input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" onChange={selectFile} />
      </label>
      {image && <div className={`${round ? "h-[82px] w-[82px] rounded-full" : "hidden"} relative shrink-0 border border-slate-200 bg-white p-1`}>
        <Image src={image.url} alt={`Prévia ${label.toLowerCase()}`} width={100} height={100} unoptimized className={`h-full w-full object-cover ${round ? "rounded-full" : "rounded-lg"}`} />
        <button type="button" onClick={onRemove} aria-label={`Remover ${label.toLowerCase()}`} className="absolute -right-1 -top-1 rounded-full bg-slate-900 p-1 text-white"><X className="h-3 w-3" /></button>
      </div>}
      {image && !round && <button type="button" onClick={onRemove} className="text-xs font-semibold text-rose-600">Remover</button>}
    </div>
    {error && <p role="alert" className="mt-1 text-xs text-rose-600">{error}</p>}
  </div>;
}

export const CreateStoreForm = () => {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [logo, setLogo] = useState<SelectedImage | null>(null);
  const [banner, setBanner] = useState<SelectedImage | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");
  const [loggedIn, setLoggedIn] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem("api_token")) { setLoggedIn(false); router.replace("/login"); }
  }, [router]);

  useEffect(() => () => { if (logo) URL.revokeObjectURL(logo.url); }, [logo]);
  useEffect(() => () => { if (banner) URL.revokeObjectURL(banner.url); }, [banner]);

  function setImage(kind: "logo" | "banner", file: File) {
    const next = { file, url: URL.createObjectURL(file) };
    if (kind === "logo") { if (logo) URL.revokeObjectURL(logo.url); setLogo(next); }
    else { if (banner) URL.revokeObjectURL(banner.url); setBanner(next); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (!name.trim() || !description.trim()) {
      setMessage("Preencha o nome e a descrição da loja.");
      return;
    }
    if (!accepted) { setMessage("Aceite os termos de uso para continuar."); return; }
    const token = localStorage.getItem("api_token");
    if (!token) { setMessage("Sua sessão expirou. Entre novamente para continuar."); router.push("/login"); return; }
    setSubmitting(true); setMessage("");
    try {
      await createCurrentStore(token, { name: name.trim(), description: description.trim() });
      if (logo || banner) await uploadCurrentStoreMedia(token, { logo: logo?.file, banner: banner?.file });
      setMessageType("success"); setMessage("Loja criada com sucesso! Abrindo sua página...");
      router.push("/loja"); router.refresh();
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 401) { localStorage.removeItem("api_token"); router.push("/login"); }
      setMessage(error instanceof Error ? error.message : "Não foi possível criar sua loja. Tente novamente.");
    } finally { setSubmitting(false); }
  }

  if (!loggedIn) return <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm"><h2 className="font-bold text-slate-900">Acesso restrito</h2><p className="mt-2 text-sm text-slate-600">Entre na sua conta para criar uma loja.</p></div>;

  const previewName = name.trim() || "TechShop";
  const previewDescription = description.trim() || "Aqui você encontra os melhores produtos com qualidade garantida.";
  return <div className="mx-auto grid w-full max-w-[1500px] grid-cols-1 items-start gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(480px,0.92fr)_minmax(550px,1.08fr)] lg:px-8 xl:gap-7">
    <section className="rounded-[24px] border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(26,39,72,0.08)] sm:p-7">
      <button type="button" onClick={() => router.back()} className="mb-4 inline-flex items-center gap-2 rounded-xl bg-violet-50 px-3 py-2 text-sm font-semibold text-violet-700"><ArrowLeft className="h-4 w-4" />Voltar</button>
      <div className="mb-6 flex items-start gap-3"><div className="rounded-2xl bg-violet-50 p-3 text-violet-600"><Store className="h-8 w-8" /></div><div><h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-[28px]">Cadastre sua Loja no MarketHub</h1><p className="mt-1 text-sm leading-6 text-slate-600">Crie sua própria loja online de forma simples e rápida. Personalize sua loja com logo, banner e uma descrição incrível!</p></div></div>
      <form onSubmit={submit} className="space-y-4">
        <ImagePicker label="Logo da Loja" help="PNG, JPG ou WEBP · Máx. 2MB" image={logo} maxSize={2} onChange={(file) => setImage("logo", file)} onRemove={() => { if (logo) URL.revokeObjectURL(logo.url); setLogo(null); }} round />
        <ImagePicker label="Banner da Loja" help="Recomendado: 1920×600 · PNG, JPG ou WEBP · Máx. 5MB" image={banner} maxSize={5} onChange={(file) => setImage("banner", file)} onRemove={() => { if (banner) URL.revokeObjectURL(banner.url); setBanner(null); }} />
        <label className="block text-sm font-bold text-slate-900">Nome da Loja <span className="text-rose-500">*</span>
          <div className="relative mt-1.5"><input required maxLength={50} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: TechShop, Mega Store..." className="w-full rounded-xl border border-slate-300 px-4 py-2.5 pr-16 font-normal outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100" /><span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-normal text-slate-500">{name.length}/50</span></div>
        </label>
        <label className="block text-sm font-bold text-slate-900">Descrição da Loja <span className="text-rose-500">*</span>
          <div className="relative mt-1.5"><textarea required maxLength={500} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Conte um pouco sobre sua loja, seus produtos e o que te torna único..." className="w-full resize-y rounded-xl border border-slate-300 px-4 py-2.5 pb-7 font-normal outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100" /><span className="absolute bottom-2 right-3 text-xs font-normal text-slate-500">{description.length}/500</span></div>
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"><input type="checkbox" required checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="h-5 w-5 rounded accent-violet-600" /> <span>Eu concordo com os <a href="/termos" target="_blank" className="text-blue-700 underline">termos de uso</a> do MarketHub</span></label>
        {message && <p role={messageType === "error" ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-sm ${messageType === "success" ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-700"}`}>{message}</p>}
        <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-500 px-5 py-3.5 font-bold text-white shadow-lg shadow-violet-200 transition hover:brightness-105 disabled:cursor-wait disabled:opacity-70"><Rocket className="h-5 w-5" />{submitting ? "Criando sua loja..." : "Criar Minha Loja"}</button>
      </form>
    </section>

    <section className="overflow-hidden rounded-[24px] border border-slate-100 bg-white shadow-[0_8px_30px_rgba(26,39,72,0.08)]">
      <div className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6"><h2 className="flex items-center gap-2 font-bold text-slate-900"><Eye className="h-5 w-5" />Pré-visualização da sua loja</h2><span className="rounded-full border border-violet-300 px-3 py-1.5 text-xs font-semibold text-violet-700">Prévia ao vivo</span></div>
      <div className="relative mx-3 h-36 overflow-hidden rounded-t-2xl bg-gradient-to-r from-[#160451] via-[#201a79] to-[#0b55c8] sm:mx-4 sm:h-44">
        {banner && <Image src={banner.url} alt="Banner da loja" width={1920} height={600} unoptimized className="absolute inset-0 h-full w-full object-cover" />}
        {!banner && <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(ellipse_at_50%_100%,rgba(144,55,255,.8),transparent_48%)] text-center text-white"><div><p className="text-lg font-semibold sm:text-2xl">Sua loja no</p><p className="bg-gradient-to-r from-white via-fuchsia-200 to-violet-300 bg-clip-text text-3xl font-black text-transparent sm:text-4xl">MarketHub</p><p className="text-xs font-semibold sm:text-sm">Qualidade, variedade e as melhores ofertas!</p></div><ShoppingBag className="absolute left-5 h-10 w-10 text-violet-300/60 sm:left-10 sm:h-14 sm:w-14"/><ShoppingBag className="absolute right-5 h-12 w-12 text-cyan-300/70 sm:right-10 sm:h-16 sm:w-16"/></div>}
      </div>
      <div className="px-5 sm:px-7">
        <div className="-mt-8 flex flex-wrap items-end justify-between gap-3"><div className="flex min-w-0 items-end gap-3"><div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-violet-50 text-violet-600 shadow-sm sm:h-24 sm:w-24">{logo ? <Image src={logo.url} alt="Logo da loja" width={100} height={100} unoptimized className="h-full w-full object-cover" /> : <Store className="h-11 w-11" />}</div><div className="min-w-0 pb-1"><h3 className="flex items-center gap-1 truncate text-xl font-extrabold text-slate-950">{previewName}<BadgeCheck className="h-5 w-5 shrink-0 fill-blue-500 text-white" /></h3><p className="mt-1 flex items-center gap-1 text-xs text-slate-600"><Star className="h-4 w-4 fill-amber-400 text-amber-400"/> 5.0 <span>(0 avaliações)</span><span className="mx-1">|</span><span className="rounded-full bg-slate-100 px-2 py-1">🏬 Loja Oficial</span></p></div></div><button type="button" className="mb-1 flex items-center gap-1 rounded-full border border-violet-300 px-3 py-2 text-sm font-semibold text-violet-700"><Heart className="h-4 w-4"/>Seguir</button></div>
        <nav className="mt-5 grid grid-cols-4 border-b border-slate-200 text-xs font-semibold text-slate-700 sm:text-sm">{[[Home,"Início"],[Layers,"Produtos"],[Bolt,"Sobre"],[Star,"Avaliações"]].map(([Icon,label],i) => { const NavIcon = Icon as typeof Home; return <div key={label as string} className={`flex items-center justify-center gap-1.5 border-b-2 py-3 ${i===0?"border-violet-600 text-violet-700":"border-transparent"}`}><NavIcon className="h-4 w-4"/>{label as string}</div>; })}</nav>
        <div className="my-4 rounded-2xl bg-gradient-to-r from-violet-50 to-indigo-50 px-4 py-6 text-center"><ShoppingBag className="mx-auto mb-2 h-8 w-8 text-blue-600"/><h4 className="font-bold text-slate-950">Bem-vindo à {previewName}!</h4><p className="mx-auto mt-1 max-w-md text-sm text-slate-700">{previewDescription}</p></div>
        <div className="grid grid-cols-3 gap-2 pb-5 text-center text-[11px] font-semibold text-slate-700 sm:text-sm"><div className="flex items-center justify-center gap-1.5"><ShieldCheck className="h-5 w-5 text-violet-600"/>Compra Segura</div><div className="flex items-center justify-center gap-1.5"><Bolt className="h-5 w-5 text-blue-600"/>Entrega Rápida</div><div className="flex items-center justify-center gap-1.5"><Headphones className="h-5 w-5 text-blue-600"/>Suporte Especializado</div></div>
      </div>
    </section>
  </div>;
};
