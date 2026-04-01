import type { ChapterEntry, SeriesEntry } from "@/lib/catalog";

type SeriesArtwork = {
  cover: string;
  hero: string;
  reader: string[];
};

const fallbackReader = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuARHZKPoW-u8jdXELPI3DHzPzWS2Nbw8-85Wm_Qk1nRQmUZhEmkERtre1VRA-O56uWIC65GBtGcp2w5TIlY5LCGCaIaXh3dqje4eLWiGiSyejhWSRLcwMStub-1dLlOmAjcibPW3KjA29kLyq2BrIfXFKZrZnRtKe1kfdmpfpCztDXSSa-FznvVNhkqF1pHOOFXYyO8xEFa9Dd7fck8YyGrxIRW-auPapLjUo7JkbkkAquCrNrLg2OyVeEE1hN_7I8f2QUw9YCBUF4",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBt62N9ciJvL-9nINxApsXQ3O81d6QPrNMm67o0d6MMem1zD85j_9tf3neeJB9l29VfaP9N8Jhm6z6jFgI9EryYl9w3VRzq9yZA2e4C0tLzOM2qRAWVHMSCLeJWx3esaSj7wUWeU7UencI8Rk15gdk-XWzWVfKDohqBbQN3HKNN19C5DB6xZyz2y4zvIiQTqf5hU3Ge7LZilM5enmlUyICmcw1-IOiSOHCxmsCKanHf52K-W_uuMoyogeGZqClfMcA1xCQIuJ1VuiE",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDD1KQMgu02RjJsFTp4uWbbvf9nIAWGLb4nkXHpYwESRiWJOEsTlCmf84qCd0JCklDUaPukRw4M7mIIMCyBiGxmJcSJBL6rMtvwL-Yr3esTs0xg8p3A2QXaBNCqWPaKV8d3LnYw5ca_kZcr3AW8qiZyGO4meC9fhqRYy9cIDRvaZFkApgfsaw4-00iFSivQWn5fZvJD_E-Ahi55lFUXMqXfKIlMW4Jt2uIv7QH2OFQICGOuHjswxffFDcF8I4wV8CO0sX8EpjA1Gt8",
];

const artworkBySlug: Record<string, SeriesArtwork> = {
  vagabond: {
    cover:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCVjfdpnRmctnfEfgQVjz3-YWxtwUtvobhb6AP5AUpdT-0Z094Twkot91jJ9HauZFMM3xNGOkwNG1Art2lWnYT5wVx-JijQNl5koxih43ZBR2P0zaPhZu6ku7-k_pRfyaKVHbtNkQE1mfTE5MJjdwVxEA54AbUnUk1vFzb--Fjcf34AuNWtt6IwXWZIPw2Kc6ICSBEouj_zQjP0eDy4Y1-7v6a7Tv6cbq2kB2D45kxs-cEHCObvnVjTjJJ4ntcO-8MB1peMGdjOWME",
    hero:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBqw7IvZrPG8quqvtRNKeyBLGt-ZwIA0LgnO6fl_qtdQCrvR19YTxYptqW0w3-4gkoW8SGQGQyQ4Dahmsa8mc2gMRpiX88dQF4WndXmDrgx4pajM51_FkmaoCNn6v3Jp7zYtAebW7wzdM9XfgWo6oTKQb8gNG3oePNW5iD8t6meCs5RCuw0-hx0h4sqoF9n8ao6mJ4IOf2mQ59F0kr7jUujaUcaEwT4NeXkoS8_5IEx1WstQ4wE37wmeToTjBwsHW6GVF23x_qs1a8",
    reader: fallbackReader,
  },
  dandadan: {
    cover:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuA7p7faI7ZdU8wbeA-wqwRXaFilQvEmDLLwhadINRt5Q48fOjBgeN-0Jfwmcy5ACmkbjI_nUQjq6yjoUBs-onMoJDbLjGEoYyoVG2J4KdFH2nk9TtgzsrB9pNyOvV8uEvjhXk0ZzRHGZU7dKXV4fIA1Mt5hI72j76USfVJQOMCze-p4dsKEw_uqR0sQ6MYg93yrOhrlPyiZxFUQOWQvXTtU4LQYx1ylkimt1HmceZXv0LrPY6_LwUQulTTIUQtqbCvedJX-WCwMlyc",
    hero:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAhOT7HU344jvVaPeBFcjnMBiJmy4R5da6mggzEbC89MrYglSflZlRK8NpuiqM5QhWHFPSKFkFstGUggRNz5M8f6bo4-Gn2ku-uJUDKhgZofDV-iiN9GGNWFMuEvzABgwYf55R2c3KXfc1e1srwmYXRMbwFn7UEHVrkEYbkqTSAOy9-xX6xxwzP5nKVpL3md96TknBpEw5710vGJ2_VUeCJtzm7NGrD4SLxWoUA0EeekSi-6hofGFOCnume6m8EZcbLo-llPwDbVPM",
    reader: fallbackReader,
  },
  monster: {
    cover:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCascHLSsXRljADh6KpVzTmftViAi2EodHtGR_-iuHruSp-9xFqwoP2nkZS6ChG4E5niljkDK9dqYu8crXJJMe6beohnZHmLGkTW5FHi0iL4fLSOMazX6OTercBz09oDb7y55rAQFsT-cVxfPPj5lJLxlvGyao292Nt46l0uu1pnS23vGJimDXdM5e3pQrv29SK6OBhxX-JR9l3mOO6Gxm8Ynql1ksMeMVOw42fW0Jk5sL85OB-S44VrqZhLyW-W4faobyld-oaKZc",
    hero:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCP9r11ZfRiCgZpqoFaSBAsQ2-3svUcBDIEHgdgA8WAyK5XR8fIa14TcQh7DbPBV7JPU2ZoRE52fdsVxXYO614NqoE8LlMKg5PPqZewpKQMK8ySmYJJRnn8ZquI8qYs3jartiUzq_YBTxPQcggMMnz9m0K2xKuyzDugr5h2aYMuJj7ts31GX0ti315xIdAZ_Z__1KPZfIQnbVz3NQ4b9pq2NVwYxvYRLgYKlt-pGq3m_yaSjiMA_tSE8O2zOHfoWHKcOWG7dwKBOu8",
    reader: fallbackReader,
  },
  "solo-leveling": {
    cover:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuADQGK_U8fYEYitsnGezvMcLinnyWIfkW9i7Lx4lyenmoCcOgXLIAKkBwxq1_gbLKNPezVBgLEXpx3XJ4I9M7CjeP0dAi7UenHADbhV7xTmQtATFSpKu1_2ZRsEVYGZPERYt_9aygEYOeFMDuGtP6uPTRYhH9AGvB4qdXGZPrhhbTN5YEGwaL9Dx2lKYaU-tL1Qk23MnFab9XGeTl4W36Nfjsd9xoi5fXaSu_7XjTYSvj1ZO6-zHHpX3Rnu2QIO8vUoWxr7rS8V5Ek",
    hero:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCeRtItOTSsBxkEyWkUIhWAvUzDiT2ohRriRaZgFJ8xweRlhbES8CpZbyDd2a6Y1lcSo1iCGLyrJjboDl3a2jiStUC9YKDfY2cq4sfzJm3w9fVmWsT062oTNRH3Z1-kUn_B4oV4h1NJy51ws4cH43iz1XhuMaZXreoSBX8sf2A8FQu8h8ccK9EIUM4IUehQjejJXSBEsnOsG59XOA1yj0Sc9Quw_S8R2XhWgabA349bwNYdtZQKw5Awhw8SrEYLNWT4nAd_XzxMd9g",
    reader: fallbackReader,
  },
  "witch-hat-atelier": {
    cover:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBXX_KLaL7ZN5flt4PEF_RXDlp-Ha9_x8tIB4coALo-HWiZeKo5UXBwnkxqIBIdGkWK4M7Hdq7lR2-KagACmnVf_YN3Ux9dSAZOZxEK2IZPNoRsYcdzW6RFwTe3jcvDNHQurUIk1jMboZEKWBcsAwwQFWpxyBdc5yIEDxcKioxf9a9-3N428Xnb4vOO7_yBtZF_Bl9_tYK5l0BpJnYMzp5An8PcsHolmq1u8KXZpJbwlW9X8V1RXn10ucB4kK0wACTKMV0FDTXa53o",
    hero:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuD9Sypmen2VXQFuw8SzVz9BuddFiykWpBhg_jTrXc9cKu7dA9vHTkAsfRDZUd-DnJwNpvLWHJHPX5ACxg1EHc4Yjp105V-h0Rj6HE5uEuG55_tDjjOl_gmtrWrOzHhwHZAYYbhJYHFC-VzTXkLsboibO96lFdE1scazxtQXfZn0J2y0q01LoQkHivbEHYnxSQRTWA3XQiwAzVl_trDorQfV2H_mE_29U7obDlUNTs1ZMfV_vjW9SGM7t5mM1QGWV5UIYiwqaSpT6Jk",
    reader: fallbackReader,
  },
  "the-breaker-eternal-force": {
    cover:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuArzwMghCE7sy-mtU-Vw1Jksb9VxJ3BwSVPbU5-9HQy4-HyxJznjc9TAJsFQE200hWMaH7PGbptEffIDAcacVDMdDu1k0pDhdR9_zMdwX08n9hmT74TqZJggKJpVlzeic9k4Fqu8GU4DKRvGz-x6t_NmblVoMveEgvlVZQvqeKiseJk1G3w_koHLuHrzl2MaR2EtDb4A6HysqXT9iJAXPyn_vuk0s_py29XeIPrDd3Et4IpqxTYfL7o0O-9bNckR46674suj8uX5bY",
    hero:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBPAQ8qKplqr4sECnX8mEGa4ZL0crExQ3Bh7bn5J9xYwPlcEM-YupLUNZhaJyxSmbuWXwN14Z0TblFWxeXPV4o0InhMs-2PPYn5_FA3okGBjgNDKtXCLF4jGlJpf0QLMt1MxPaLYSjkNrLVZijzwPlr_rRzn-KbO-wcJl3Kwe2AGGjNX9Y2tcW6eIDDp_2Ewj7zYwejliwuWS2-xf5VViopNiliq0pgV5SnDS7WQw_0Suk8i-h7hkTVc_jZKljje6-zJvxaQRFq_n4",
    reader: fallbackReader,
  },
};

type ArtworkInput =
  | string
  | {
      slug: string;
      coverImage?: string;
      heroImage?: string;
      chapters?: ChapterEntry[];
    };

export function getSeriesArtwork(input: ArtworkInput): SeriesArtwork {
  const slug = typeof input === "string" ? input : input.slug;
  const fallback = artworkBySlug[slug] ?? {
    cover: fallbackReader[0],
    hero: fallbackReader[2],
    reader: fallbackReader,
  };

  if (typeof input === "string") {
    return fallback;
  }

  return {
    cover: input.coverImage || fallback.cover,
    hero: input.heroImage || input.coverImage || fallback.hero,
    reader: input.chapters?.find((chapter) => chapter.pageImages?.length)?.pageImages || fallback.reader,
  };
}

export function getSeriesTypeLabel(series: SeriesEntry) {
  return series.type.toUpperCase();
}
