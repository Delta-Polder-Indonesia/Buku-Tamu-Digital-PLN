import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// Identitas utama dan alias noreply resmi akun pemilik repo.
export const OWNER_NAME = "Delta-Polder-Indonesia";
export const OWNER_EMAIL = "anakkostbgusop2@gmail.com";
export const OWNER_GITHUB_ID = "159487648";
export const OWNER_NOREPLY_EMAIL = `${OWNER_GITHUB_ID}+${OWNER_NAME}@users.noreply.github.com`;
const OWNER_IDENTITAS = `${OWNER_NAME} <${OWNER_EMAIL}>`.toLowerCase();
const GITHUB_COMMITTER = "github <noreply@github.com>";
const TRAILER_ATRIBUSI = /^\\s*(co-authored-by|signed-off-by|acked-by|reviewed-by|helped-by|reported-by|suggested-by)\\s*:/i;
const POLA_AGEN = [
  /\\barena-ai-coding-agent\\b/i,
  /\\barena-agent\\b/i,
  /\\b298482267\\+arena-ai-coding-agent\\[bot\\]@users\\.noreply\\.github\\.com\\b/i,
  /\\b297053741\\+arena-agent@users\\.noreply\\.github\\.com\\b/i,
];
const POLA_METADATA_AGEN = /^\\s*(generated-by|agent|x-agent|ai-generated|ai-agent)\\s*:/i;

const normalisasi = (nilai) => String(nilai ?? "").trim().toLowerCase();

export function masalahIdentitas(commit) {
  const {
    authorName, authorEmail, committerName, committerEmail,
    githubAuthorLogin, githubCommitterLogin, message,
  } = commit;
  const masalah = [];
  const authorEmailNormal = normalisasi(authorEmail);
  const committerEmailNormal = normalisasi(committerEmail);
  const authorSah = (
    authorName === OWNER_NAME && authorEmailNormal === OWNER_EMAIL
  ) || (
    authorEmailNormal === normalisasi(OWNER_NOREPLY_EMAIL)
      && githubAuthorLogin === OWNER_NAME
  );
  const committer = `${normalisasi(committerName)} <${committerEmailNormal}>`;
  const committerSah = committer === OWNER_IDENTITAS
    || committer === GITHUB_COMMITTER
    || (
      committerEmailNormal === normalisasi(OWNER_NOREPLY_EMAIL)
      && githubCommitterLogin === OWNER_NAME
    );

  if (!authorSah) masalah.push("author bukan identitas pemilik");
  if (!committerSah) masalah.push("committer bukan identitas pemilik atau GitHub");

  // Footer atribusi hanya boleh menunjuk identitas pemilik repo.
  for (const baris of String(message ?? "").split(/\\r?\\n/)) {
    const cocokTrailer = baris.match(TRAILER_ATRIBUSI);
    if (cocokTrailer) {
      const nilai = normalisasi(baris.slice(cocokTrailer[0].length));
      if (nilai !== OWNER_IDENTITAS) masalah.push("footer atribusi bukan identitas pemilik");
    }
    if (POLA_AGEN.some((pola) => pola.test(baris))) {
      masalah.push("pesan commit menyebut identitas agen");
    }
    if (POLA_METADATA_AGEN.test(baris)) {
      masalah.push("metadata agen terdeteksi di pesan commit");
    }
  }
  return masalah;
}

export function rentangEvent(eventName, event, git) {
  if (eventName === "pull_request") {
    const base = event.pull_request?.base?.sha;
    const head = event.pull_request?.head?.sha;
    sahSha(base);
    sahSha(head);
    return { base: git(["merge-base", base, head]).trim(), head };
  }
  if (eventName === "push") {
    const base = event.before;
    const head = event.after;
    sahSha(base);
    sahSha(head);
    if (/^0+$/.test(head)) throw new Error("Push penghapusan tidak memiliki head untuk diperiksa.");
    return { base: /^0+$/.test(base) ? null : base, head };
  }
  throw new Error("Event pemeriksaan identitas tidak didukung.");
}

function sahSha(sha) {
  if (typeof sha !== "string" || !/^[a-f0-9]{40,64}$/i.test(sha)) {
    throw new Error("SHA event tidak sah.");
  }
}

async function identitasGitHub(repo, sha, token, fetcher) {
  if (!token || !repo) throw new Error("Token atau nama repo tidak tersedia untuk verifikasi identitas GitHub.");
  const response = await fetcher(
    `https://api.github.com/repos/${repo}/commits/${sha}`,
    {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
    },
  );
  if (!response.ok) throw new Error(`GitHub API gagal memverifikasi ${sha}: HTTP ${response.status}`);
  const data = await response.json();
  return {
    authorLogin: data.author?.login ?? null,
    committerLogin: data.committer?.login ?? null,
  };
}

export async function periksaRentang({ base, head }, git, {
  repo = process.env.GITHUB_REPOSITORY,
  token = process.env.GITHUB_TOKEN,
  fetcher = fetch,
} = {}) {
  sahSha(head);
  if (base) sahSha(base);
  const daftar = git(["rev-list", base ? `${base}..${head}` : head])
    .trim()
    .split(/\\s+/)
    .filter(Boolean);

  if (!daftar.length) {
    throw new Error("DITOLAK: rentang commit kosong, pemeriksaan tidak boleh dianggap lulus.");
  }

  const gagal = [];
  for (const sha of daftar) {
    const fields = git(["show", "-s", "--format=%an%x00%ae%x00%cn%x00%ce%x00%P%x00%B", sha]).split("\\0");
    const authorEmail = fields[1];
    const committerEmail = fields[3];
    const perluVerifikasiAkun = (
      normalisasi(authorEmail) === normalisasi(OWNER_NOREPLY_EMAIL)
      || normalisasi(committerEmail) === normalisasi(OWNER_NOREPLY_EMAIL)
    );
    let githubAuthorLogin = null;
    let githubCommitterLogin = null;
    if (perluVerifikasiAkun) {
      try {
        ({ authorLogin: githubAuthorLogin, committerLogin: githubCommitterLogin } =
          await identitasGitHub(repo, sha, token, fetcher));
      } catch (error) {
        gagal.push(`${sha}: verifikasi akun GitHub gagal: ${error.message}`);
        continue;
      }
    }
    const masalah = masalahIdentitas({
      authorName: fields[0],
      authorEmail,
      committerName: fields[2],
      committerEmail,
      githubAuthorLogin,
      githubCommitterLogin,
      parents: fields[4].split(" ").filter(Boolean),
      message: fields.slice(5).join("\\0"),
    });
    if (masalah.length) gagal.push(`${sha}: ${masalah.join("; ")}`);
  }
  if (gagal.length) throw new Error(`DITOLAK:\\n${gagal.join("\\n")}`);
  return daftar.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const git = (args) =>
      execFileSync("git", args, { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
    const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
    const jumlah = await periksaRentang(
      rentangEvent(process.env.GITHUB_EVENT_NAME, event, git),
      git,
    );
    console.log(`SUKSES: ${jumlah} commit lolos pemeriksaan identitas pemilik dan footer atribusi.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
