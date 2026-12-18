import type { ProjectBundleFiles } from '../generator/buildSite'

export const GITHUB_PAGES_IPS = [
  '185.199.108.153',
  '185.199.109.153',
  '185.199.110.153',
  '185.199.111.153',
]

export interface GitHubUserInfo {
  login: string
  name: string | null
  avatar_url: string
}

export interface PublishResult {
  repoUrl: string
  pagesUrl: string
  customDomain: string
  filesUploaded: number
}

function ghHeaders(token: string) {
  return {
    Authorization: `Bearer ${token.trim()}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  }
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

export async function verifyGitHubToken(token: string): Promise<GitHubUserInfo> {
  const res = await fetch('https://api.github.com/user', {
    headers: ghHeaders(token),
  })
  if (!res.ok) {
    throw new Error('Token de GitHub inválido o expirado (verifica el permiso repo).')
  }
  return (await res.json()) as GitHubUserInfo
}

export async function publishSiteToGitHubPages(params: {
  token: string
  repoInput: string
  customDomain: string
  bundle: ProjectBundleFiles
  siteName: string
}): Promise<PublishResult> {
  const { token, repoInput, customDomain, bundle, siteName } = params
  const user = await verifyGitHubToken(token)

  const cleanInput = repoInput
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/, '')
    .replace(/^\/|\/$/g, '')

  if (!cleanInput) {
    throw new Error('Escribe el nombre del repositorio (ej. mi-restaurante o usuario/repo).')
  }

  const parts = cleanInput.split('/')
  const owner = parts.length > 1 ? parts[0] : user.login
  const repo = parts.length > 1 ? parts[1] : parts[0]
  const headers = ghHeaders(token)

  // 1. Verificar o crear repositorio
  let repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers })
  let defaultBranch = 'main'

  if (repoRes.status === 404) {
    const createEndpoint =
      owner.toLowerCase() === user.login.toLowerCase()
        ? 'https://api.github.com/user/repos'
        : `https://api.github.com/orgs/${owner}/repos`

    const createRes = await fetch(createEndpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: repo,
        description: `${siteName} — Sitio web generado con Menutech Maker Web`,
        private: false,
        auto_init: true,
      }),
    })

    if (!createRes.ok) {
      const errBody = await createRes.text()
      throw new Error(`No se pudo crear el repositorio ${owner}/${repo}: ${errBody}`)
    }
    const createdRepo = (await createRes.json()) as { default_branch?: string }
    defaultBranch = createdRepo.default_branch || 'main'
  } else if (!repoRes.ok) {
    throw new Error(`Error accediendo a ${owner}/${repo} (código ${repoRes.status}).`)
  } else {
    const existingRepo = (await repoRes.json()) as { default_branch?: string }
    defaultBranch = existingRepo.default_branch || 'main'
  }

  // 2. Obtener ref HEAD (si el repo estaba vacío, inicializar con README)
  let refRes = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/ref/heads/${defaultBranch}`,
    { headers },
  )

  if (refRes.status === 404 || refRes.status === 409) {
    await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/README.md`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        message: 'chore: inicializar repositorio',
        content: utf8ToBase64(`# ${siteName}\n\nGenerado con Menutech Maker Web.\n`),
      }),
    })
    refRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/git/ref/heads/${defaultBranch}`,
      { headers },
    )
  }

  if (!refRes.ok) {
    throw new Error('No se pudo obtener la rama principal del repositorio.')
  }

  const refData = (await refRes.json()) as { object: { sha: string } }
  const latestCommitSha = refData.object.sha

  const commitRes = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/commits/${latestCommitSha}`,
    { headers },
  )
  const commitData = (await commitRes.json()) as { tree: { sha: string } }

  // 3. Crear blobs para cada archivo del proyecto separado
  const filesToUpload: Array<{ path: string; contentB64: string }> = [
    { path: 'index.html', contentB64: utf8ToBase64(bundle.indexHtml) },
    { path: 'css/styles.css', contentB64: utf8ToBase64(bundle.stylesCss) },
    { path: 'js/main.js', contentB64: utf8ToBase64(bundle.mainJs) },
    { path: '.nojekyll', contentB64: utf8ToBase64('') },
    { path: 'sitemap.xml', contentB64: utf8ToBase64(bundle.sitemapXml) },
    { path: 'robots.txt', contentB64: utf8ToBase64(bundle.robotsTxt) },
    { path: 'manifest.webmanifest', contentB64: utf8ToBase64(bundle.manifestJson) },
    ...bundle.assets.map((a) => ({ path: a.path, contentB64: a.base64 })),
  ]

  if (bundle.cname) {
    filesToUpload.push({ path: 'CNAME', contentB64: utf8ToBase64(bundle.cname) })
  }

  const treeEntries = await Promise.all(
    filesToUpload.map(async (f) => {
      const blobRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/blobs`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ content: f.contentB64, encoding: 'base64' }),
      })
      if (!blobRes.ok) {
        throw new Error(`Error subiendo archivo ${f.path}`)
      }
      const blob = (await blobRes.json()) as { sha: string }
      return {
        path: f.path,
        mode: '100644',
        type: 'blob',
        sha: blob.sha,
      }
    }),
  )

  const treeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      base_tree: commitData.tree.sha,
      tree: treeEntries,
    }),
  })
  if (!treeRes.ok) throw new Error('Error creando árbol de archivos en GitHub.')
  const treeData = (await treeRes.json()) as { sha: string }

  const newCommitRes = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/commits`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
        message: `deploy: publicar ${siteName} desde Menutech Maker Web`,
        tree: treeData.sha,
        parents: [latestCommitSha],
      }),
    },
  )
  if (!newCommitRes.ok) throw new Error('Error creando commit en GitHub.')
  const newCommit = (await newCommitRes.json()) as { sha: string }

  const updateRefRes = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/refs/heads/${defaultBranch}`,
    {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ sha: newCommit.sha, force: false }),
    },
  )
  if (!updateRefRes.ok) throw new Error('Error actualizando rama principal.')

  // 4. Activar GitHub Pages automáticamente
  const pagesRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/pages`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      source: { branch: defaultBranch, path: '/' },
    }),
  })

  if (pagesRes.status === 409 || pagesRes.ok) {
    if (bundle.cname) {
      await fetch(`https://api.github.com/repos/${owner}/${repo}/pages`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          cname: bundle.cname,
          source: { branch: defaultBranch, path: '/' },
        }),
      })
    }
  }

  return {
    repoUrl: `https://github.com/${owner}/${repo}`,
    pagesUrl: `https://${owner.toLowerCase()}.github.io/${repo}/`,
    customDomain: bundle.cname || customDomain.trim(),
    filesUploaded: filesToUpload.length,
  }
}

export async function checkDomainDns(domain: string): Promise<{
  pointsToGitHub: boolean
  ips: string[]
}> {
  const clean = domain
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/.*$/, '')

  if (!clean) return { pointsToGitHub: false, ips: [] }

  const res = await fetch(
    `https://dns.google/resolve?name=${encodeURIComponent(clean)}&type=A`,
  )
  if (!res.ok) return { pointsToGitHub: false, ips: [] }
  const data = (await res.json()) as { Answer?: Array<{ data?: string }> }
  const ips = (data.Answer || []).map((a) => a.data || '').filter(Boolean)
  const pointsToGitHub = ips.some((ip) => GITHUB_PAGES_IPS.includes(ip))
  return { pointsToGitHub, ips }
}
