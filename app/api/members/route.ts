import { getConnectionString } from "@netlify/database";
import postgres from "postgres";

export const runtime = "nodejs";

type SeedRow = [
  number, string, string, number, number, string, string,
  number | null, number | null, number | null, number | null,
  string, string, string, string,
];

const seedRows: SeedRow[] = [
  [155,"Samuel Thomas","1-Wk Trial",1,13,"20 Jul","Pending Waiver",1,null,null,null,"","","","Due this week"],
  [96,"Valentina Chesneau","1-Wk Trial",1,7,"26 Jul","",3,null,null,null,"","","","Due this week"],
  [167,"Jai Peters","1-Wk Trial",1,6,"27 Jul","Rolled Over",2,null,null,null,"","","","Due this week"],
  [131,"Jimmy Cappie","1-Wk Trial",1,21,"3 Aug","Straight to Membership",2,1,null,null,"","","","Membership nurture"],
  [135,"Stevie Holland","KS 28d",3,19,"5 Aug","Straight to Membership",1,2,0,null,"Harry","💬 Text","","Membership nurture"],
  [148,"Viv Muddle","KS 28d",2,14,"10 Aug","Straight to Membership",3,3,null,null,"Mitch","💬 Text","","Membership nurture"],
  [149,"Tremayne Morris","KS 28d",2,14,"10 Aug","Straight to Membership",2,2,null,null,"Harry","💬 Text","","Membership nurture"],
  [151,"Henrique Nogueira De Sa","KS 28d",2,14,"10 Aug","Straight to Membership",4,4,null,null,"Harry","💬 Text","","Membership nurture"],
  [161,"Luiza Credidio","1-Wk Trial",1,12,"12 Aug","Straight to Membership",1,0,null,null,"","","","Membership nurture"],
  [164,"Magnus Lund","KS 28d",1,0,"24 Aug","Straight to Membership",0,0,null,null,"Jakob","📞 Call","","Membership nurture"],
  [119,"Pele Bengiat","KS 28d",4,28,"27 Jul","Not Rolled Over",2,1,0,0,"Harry","💬 Text","","Final conversation"],
  [122,"Shawn Ming Wei Ho","KS 28d",4,28,"27 Jul","",2,1,1,1,"Mitch","💬 Text","","Final conversation"],
  [128,"Marcio Pozzani","KS 28d",4,28,"27 Jul","Not Rolled Over",2,1,4,1,"Mitch","💬 Text","","Final conversation"],
  [82,"Gareth Guscott","KS 28d",4,27,"28 Jul","",2,2,4,0,"Jakob","📞 Call","","Final conversation"],
  [117,"George Davies","KS 28d",4,27,"28 Jul","",2,0,0,2,"Harry","💬 Text","","Final conversation"],
  [124,"Jarvis Anderson","KS 28d",4,27,"28 Jul","Not Rolled Over",2,2,2,0,"Jakob","📧 Email","","Final conversation"],
  [125,"Samson Levy","KS 28d",4,27,"28 Jul","Not Rolled Over",2,4,4,4,"","","Work","Final conversation"],
  [126,"Ryan Hodson","KS 28d",4,26,"29 Jul","",3,0,0,0,"Jakob","📞 Call","","Final conversation"],
  [127,"Hyan Portugal","KS 28d",4,26,"29 Jul","",2,2,3,2,"Jakob","💬 Text","","Final conversation"],
  [130,"Natasha Nelson","KS 28d",3,23,"1 Aug","",2,3,0,null,"Jakob","📞 Call","","Start conversations"],
  [132,"Jake Phillips","KS 28d",3,21,"3 Aug","",3,5,2,null,"Mitch","💬 Text","","Start conversations"],
  [133,"Kyle Lathole","KS 28d",3,21,"3 Aug","",4,3,3,null,"Harry","💬 Text","","Start conversations"],
  [134,"Javier Montano","KS 28d",3,20,"4 Aug","",2,4,3,null,"Mitch","💬 Text","","Start conversations"],
  [138,"Martin Wirkus","KS 28d",3,19,"5 Aug","",1,0,0,null,"Jakob","📞 Call","","Start conversations"],
  [139,"Liam Sexton","KS 28d",3,19,"5 Aug","",1,1,1,null,"Jakob","📞 Call","","Start conversations"],
  [137,"Tara Eberle","KS 28d",2,16,"8 Aug","",3,3,null,null,"Harry","💬 Text","","Monitor"],
  [141,"Mia Thomas","KS 28d",2,16,"8 Aug","",5,3,null,null,"Mitch","💬 Text","","Monitor"],
  [118,"Sam Hale","KS 28d",2,14,"10 Aug","",1,0,null,null,"Mitch","💬 Text","","Monitor"],
  [140,"Samantha Peacock","KS 28d",2,14,"10 Aug","",4,0,null,null,"Jakob","📞 Call","","Monitor"],
  [142,"Maria Nenarokova","KS 28d",2,14,"10 Aug","",3,2,null,null,"Harry","💬 Text","","Monitor"],
  [145,"Ryan Spencer","KS 28d",2,14,"10 Aug","",4,5,null,null,"Mitch","💬 Text","","Monitor"],
  [146,"Lingyun Li","KS 28d",2,14,"10 Aug","",3,1,null,null,"Harry","💬 Text","","Monitor"],
  [147,"Sebastian Hardt","KS 28d",2,14,"10 Aug","",2,2,null,null,"Harry","💬 Text","","Monitor"],
  [152,"Vy Owen","KS 28d",2,13,"11 Aug","",3,2,null,null,"Harry","💬 Text","","Monitor"],
  [150,"Jack Preston","KS 28d",2,12,"12 Aug","",2,4,null,null,"Mitch","💬 Text","","Monitor"],
  [153,"Gil Rabinovich","KS 28d",2,12,"12 Aug","",2,2,null,null,"Harry","💬 Text","","Monitor"],
  [156,"Paula Mascioli","KS 28d",2,12,"12 Aug","",1,0,null,null,"Jakob","📞 Call","","Monitor"],
  [160,"Connor Green","KS 28d",2,12,"12 Aug","",3,3,null,null,"Mitch","💬 Text","","Monitor"],
  [162,"Gage Powell","KS 28d",1,9,"15 Aug","",3,null,null,null,"Jakob","💬 Text","","Just started"],
  [159,"Brianna Keary","KS 28d",1,7,"17 Aug","",3,null,null,null,"Harry","💬 Text","","Just started"],
  [165,"Logan Thomson","KS 28d",1,7,"17 Aug","",3,null,null,null,"Harry","💬 Text","","Just started"],
  [166,"Rob Moradmand","KS 28d",1,6,"18 Aug","",2,null,null,null,"Mitch","💬 Text","","Just started"],
  [163,"Dean Huia","KS 28d",1,5,"19 Aug","",0,null,null,null,"Jakob","📞 Call","","Just started"],
  [168,"Emily Boettner","KS 28d",0,-8,"1 Sep","",null,null,null,null,"","","","Coming soon"],
  [136,"Jasmine Sisson","KS 28d",2,16,"8 Aug","Extended",1,0,null,null,"Jakob","📞 Call","","Extended or paused"],
  [143,"Lisa Sisson","KS 28d",2,16,"8 Aug","Extended",1,0,null,null,"Jakob","📞 Call","","Extended or paused"],
  [129,"Declan Marshall","KS 28d",3,24,"31 Jul","Extended",0,0,0,null,"Jakob","📞 Call","Not starting yet","Extended or paused"],
  [99,"Brooke Holloway","KS 28d",1,48,"18 Aug","Extended",2,null,null,null,"Jakob","💬 Text","Suspended for rib injury until 28 Jul","Extended or paused"],
  [121,"Lawrence Deffense","KS 28d",4,27,"28 Jul","Extended",2,1,null,null,"Harry","💬 Text","Suspended until July 27","Extended or paused"],
];

const createTableSql = `
  CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT '',
    week INTEGER NOT NULL DEFAULT 0,
    days INTEGER NOT NULL DEFAULT 0,
    ks_end TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT '',
    attendance1 INTEGER,
    attendance2 INTEGER,
    attendance3 INTEGER,
    attendance4 INTEGER,
    outreach_by TEXT NOT NULL DEFAULT '',
    method TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    segment TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`;

async function initialize() {
  const sql = getSql();
  await sql.unsafe(createTableSql);
  await sql.unsafe("CREATE INDEX IF NOT EXISTS members_week_idx ON members (week)");
  await sql.unsafe("CREATE INDEX IF NOT EXISTS members_status_idx ON members (status)");
  const [count] = await sql<{ total: string }[]>`SELECT COUNT(*) AS total FROM members`;
  if (Number(count?.total ?? 0) > 0) return;

  await sql.begin(async (transaction) => {
    for (const row of seedRows) {
      await transaction.unsafe(
        `INSERT INTO members
          (id, name, type, week, days, ks_end, status, attendance1, attendance2, attendance3, attendance4, outreach_by, method, notes, segment)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
         ON CONFLICT (id) DO NOTHING`,
        row,
      );
    }
  });
}

let sqlClient: ReturnType<typeof postgres> | undefined;

function getSql() {
  sqlClient ??= postgres(getConnectionString(), {
    max: 2,
    idle_timeout: 20,
    connect_timeout: 10,
  });
  return sqlClient;
}

function mapMember(row: Record<string, unknown>) {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    week: row.week,
    days: row.days,
    ksEnd: row.ks_end,
    status: row.status,
    attendance1: row.attendance1,
    attendance2: row.attendance2,
    attendance3: row.attendance3,
    attendance4: row.attendance4,
    outreachBy: row.outreach_by,
    method: row.method,
    notes: row.notes,
    segment: row.segment,
    updatedAt: row.updated_at,
  };
}

export async function GET() {
  try {
    await initialize();
    const rows = await getSql().unsafe<Record<string, unknown>[]>(
      "SELECT * FROM members ORDER BY CASE WHEN week >= 4 AND status = '' THEN 0 WHEN COALESCE(attendance4, attendance3, attendance2, attendance1, 0) = 0 THEN 1 ELSE 2 END, week DESC, name",
    );
    return Response.json({ members: rows.map(mapMember) });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Could not load members" },
      { status: 500 },
    );
  }
}

const fields: Record<string, string> = {
  name: "name",
  type: "type",
  week: "week",
  days: "days",
  ksEnd: "ks_end",
  status: "status",
  attendance1: "attendance1",
  attendance2: "attendance2",
  attendance3: "attendance3",
  attendance4: "attendance4",
  outreachBy: "outreach_by",
  method: "method",
  notes: "notes",
  segment: "segment",
};

export async function PATCH(request: Request) {
  try {
    await initialize();
    const payload = (await request.json()) as Record<string, unknown>;
    const id = Number(payload.id);
    if (!Number.isInteger(id)) {
      return Response.json({ error: "A valid member id is required" }, { status: 400 });
    }

    const changes = Object.entries(fields).filter(([key]) =>
      Object.prototype.hasOwnProperty.call(payload, key),
    );
    if (!changes.length) {
      return Response.json({ error: "No valid fields were provided" }, { status: 400 });
    }

    const setClause = changes
      .map(([, column], index) => `${column} = $${index + 1}`)
      .join(", ");
    const values = changes.map(
      ([key]) => payload[key] as string | number | boolean | null,
    );
    const idPlaceholder = changes.length + 1;
    const [row] = await getSql().unsafe<Record<string, unknown>[]>(
      `UPDATE members
       SET ${setClause}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${idPlaceholder}
       RETURNING *`,
      [...values, id],
    );
    if (!row) return Response.json({ error: "Member not found" }, { status: 404 });
    return Response.json({ member: mapMember(row) });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Could not update member" },
      { status: 500 },
    );
  }
}
