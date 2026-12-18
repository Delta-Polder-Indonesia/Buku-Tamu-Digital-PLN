import { describe, expect, it } from "vitest";
import {
  OWNER_EMAIL,
  OWNER_NAME,
  masalahIdentitas,
  periksaRentang,
  rentangEvent,
} from "../scripts/verify-git-identity.mjs";

const sha = (digit) => digit.repeat(40);
const identitasValid = {
  authorName: OWNER_NAME,
  authorEmail: OWNER_EMAIL,
  committerName: OWNER_NAME,
  committerEmail: OWNER_EMAIL,
  parents: [sha("a")],
  message: "fix: update visitor validation",
};

describe("verifikasi identitas Git", () => {
  it("menerima author dan committer pemilik repo", () => {
    expect(masalahIdentitas(identitasValid)).toEqual([]);
  });

  it("menerima committer GitHub untuk commit hasil merge/squash dengan author pemilik", () => {
    expect(masalahIdentitas({
      ...identitasValid,
      committerName: "GitHub",
      committerEmail: "noreply@github.com",
    })).toEqual([]);
  });

  it("menolak author agen atau identitas yang bukan pemilik", () => {
    expect(masalahIdentitas({
      ...identitasValid,
      authorName: "Arena AI Coding Agent",
      authorEmail: "agent@example.com",
    })).toContain("author bukan identitas pemilik");
  });

  it("menolak committer selain pemilik atau GitHub", () => {
    expect(masalahIdentitas({
      ...identitasValid,
      committerName: "External Bot",
      committerEmail: "bot@example.com",
    })).toContain("committer bukan identitas pemilik atau GitHub");
  });

  it("menolak footer co-author dari identitas lain", () => {
    expect(masalahIdentitas({
      ...identitasValid,
      message: "feat: add feature\\n\\nCo-authored-by: Agent <agent@example.com>",
    })).toContain("footer atribusi bukan identitas pemilik");
  });

  it("menolak penyebutan identitas agen dan metadata agen", () => {
    expect(masalahIdentitas({
      ...identitasValid,
      message: "feat: add feature\\nGenerated-by: Arena Agent",
    })).toEqual([
      "pesan commit menyebut identitas agen",
      "metadata agen terdeteksi di pesan commit",
    ]);
  });
});

describe("rentang commit yang diverifikasi", () => {
  it("mengambil merge-base untuk pull request", () => {
    const git = (args) => args[0] === "merge-base" ? sha("b") : "";
    expect(rentangEvent("pull_request", {
      pull_request: { base: { sha: sha("a") }, head: { sha: sha("c") } },
    }, git)).toEqual({ base: sha("b"), head: sha("c") });
  });

  it("menggunakan rentang before..after untuk push", () => {
    expect(rentangEvent("push", { before: sha("a"), after: sha("c") }, () => "")).toEqual({
      base: sha("a"),
      head: sha("c"),
    });
  });

  it("menolak rentang commit kosong", () => {
    expect(() => periksaRentang({ base: sha("a"), head: sha("b") }, () => ""))
      .toThrow(/rentang commit kosong/);
  });

  it("memvalidasi commit yang ditemukan pada rentang", () => {
    const commitSha = sha("c");
    const git = (args) => {
      if (args[0] === "rev-list") return commitSha;
      if (args[0] === "show") {
        return [
          OWNER_NAME,
          OWNER_EMAIL,
          "GitHub",
          "noreply@github.com",
          sha("a"),
          "fix: safe change",
        ].join("\\0");
      }
      return "";
    };
    expect(periksaRentang({ base: sha("a"), head: sha("b") }, git)).toBe(1);
  });
});
