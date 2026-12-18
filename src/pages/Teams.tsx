import { Mail, ShieldCheck, Users } from 'lucide-react';

const MEMBERS = [
  { name: 'A. Okafor', role: 'Operations Lead', initials: 'AO', status: 'online' },
  { name: 'M. Lindqvist', role: 'Incident Commander', initials: 'ML', status: 'online' },
  { name: 'R. Tanaka', role: 'Workflow Engineer', initials: 'RT', status: 'away' },
  { name: 'S. Delacroix', role: 'SLA Analyst', initials: 'SD', status: 'offline' },
];

export default function Teams() {
  return (
    <div className="space-y-5">
      <div>
        <p className="num text-[10px] uppercase tracking-[0.18em] text-accent">Organization</p>
        <h1 className="font-display mt-1 text-xl font-semibold tracking-tight text-ink">Teams</h1>
        <p className="mt-1 text-xs text-ink-faint">Ownership and response coverage across the operations workspace.</p>
      </div>
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {MEMBERS.map((member) => (
          <article key={member.name} className="glass glass-hover p-5">
            <div className="flex items-start justify-between">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-accent/12 text-xs font-semibold text-accent">{member.initials}</div>
              <span className={`h-2 w-2 rounded-full ${member.status === 'online' ? 'bg-emerald' : member.status === 'away' ? 'bg-amber' : 'bg-ink-faint/50'}`} />
            </div>
            <h2 className="mt-4 text-sm font-semibold text-ink">{member.name}</h2>
            <p className="mt-1 text-xs text-ink-faint">{member.role}</p>
            <div className="mt-5 flex gap-2 border-t border-hairline pt-3">
              <button title={`Email ${member.name}`} className="rounded-md border border-hairline p-2 text-ink-faint hover:border-accent/40 hover:text-accent"><Mail className="h-3.5 w-3.5" /></button>
              <button title={`Manage ${member.name}`} className="rounded-md border border-hairline p-2 text-ink-faint hover:border-accent/40 hover:text-accent"><ShieldCheck className="h-3.5 w-3.5" /></button>
            </div>
          </article>
        ))}
      </section>
      <section className="rounded-xl border border-hairline bg-surface/40 p-5">
        <div className="flex items-center gap-3">
          <Users className="h-5 w-5 text-accent" />
          <div>
            <h2 className="text-sm font-semibold text-ink">Acme Global Operations</h2>
            <p className="mt-1 text-xs text-ink-faint">4 active members · 3 on-call responders · 2 teams</p>
          </div>
        </div>
      </section>
    </div>
  );
}
