"use client";

import { useMemo, useState } from "react";
import { Copy, FilePlus2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BLOG_CLUSTERS, BLOG_CONTENT_ROLES, BLOG_EDITORIAL_PRIORITIES, BLOG_LOCALES } from "@/content/blog/config";
import type { BlogArticleCluster, BlogArticleLocale, BlogContentRole, BlogEditorialPriority } from "@/content/blog/types";

export function NewBlogArticleCommand() {
  const [open, setOpen] = useState(false);
  const [articleId, setArticleId] = useState("");
  const [locale, setLocale] = useState<BlogArticleLocale>("pt-BR");
  const [cluster, setCluster] = useState<BlogArticleCluster>("ats-fundamentos");
  const [role, setRole] = useState<BlogContentRole>("satellite");
  const [priority, setPriority] = useState<BlogEditorialPriority>("B");
  const [copied, setCopied] = useState(false);

  const command = useMemo(() => {
    const safeArticleId = articleId.trim() || "novo-artigo";
    return `npm run blog:new -- --article-id=${safeArticleId} --locales=${locale} --cluster=${cluster} --role=${role} --priority=${priority}`;
  }, [articleId, cluster, locale, priority, role]);

  async function copyCommand() {
    await navigator.clipboard.writeText(command);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <>
      <Button type="button" variant="brand" className="gap-2" onClick={() => setOpen(true)}>
        <FilePlus2 className="h-4 w-4" />
        Novo artigo
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Novo artigo</DialogTitle>
            <DialogDescription>Esta ação não cria arquivos. Ela gera um comando e o checklist editorial.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="new-blog-article-id">articleId</Label>
              <Input id="new-blog-article-id" value={articleId} onChange={(event) => setArticleId(event.target.value)} placeholder="curriculo-para-servicos-gerais" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-blog-locale">Locale</Label>
              <select id="new-blog-locale" value={locale} onChange={(event) => setLocale(event.target.value as BlogArticleLocale)} className="h-10 w-full rounded-md border border-neutral-200 bg-white px-3 text-sm">
                {BLOG_LOCALES.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-blog-cluster">Cluster</Label>
              <select id="new-blog-cluster" value={cluster} onChange={(event) => setCluster(event.target.value as BlogArticleCluster)} className="h-10 w-full rounded-md border border-neutral-200 bg-white px-3 text-sm">
                {(Object.keys(BLOG_CLUSTERS) as BlogArticleCluster[]).map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-blog-role">Papel editorial</Label>
              <select id="new-blog-role" value={role} onChange={(event) => setRole(event.target.value as BlogContentRole)} className="h-10 w-full rounded-md border border-neutral-200 bg-white px-3 text-sm">
                {BLOG_CONTENT_ROLES.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-blog-priority">Prioridade</Label>
              <select id="new-blog-priority" value={priority} onChange={(event) => setPriority(event.target.value as BlogEditorialPriority)} className="h-10 w-full rounded-md border border-neutral-200 bg-white px-3 text-sm">
                {BLOG_EDITORIAL_PRIORITIES.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
          </div>

          <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4">
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-xs font-bold uppercase text-neutral-500">Comando</span>
              <Button type="button" variant="outline" size="sm" className="gap-2" onClick={() => void copyCommand()}>
                <Copy className="h-3.5 w-3.5" />
                {copied ? "Copiado" : "Copiar"}
              </Button>
            </div>
            <code className="block break-all font-mono text-xs text-neutral-800">{command}</code>
            <p className="mt-2 text-[11px] text-neutral-500">Contexto selecionado: cluster {cluster}, papel {role}, prioridade {priority}.</p>
          </div>

          <ol className="grid gap-2 text-sm text-neutral-600 sm:grid-cols-2">
            {["preencher manifest", "escrever conteúdo", "revisar fontes", "executar npm run blog:sync", "executar testes", "abrir Pull Request"].map((item, index) => (
              <li key={item} className="rounded-lg border border-neutral-100 bg-white px-3 py-2">
                <span className="font-bold text-neutral-900">{index + 1}.</span> {item}
              </li>
            ))}
          </ol>
        </DialogContent>
      </Dialog>
    </>
  );
}
