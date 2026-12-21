# Parent-managed dependency versions

Status: Accepted

## Context

Most Spring Boot projects declare dependencies without versions: the versions
come from the parent POM (`spring-boot-starter-parent`, which inherits
`spring-boot-dependencies`) and from BOMs it imports. The collectors record such
a dependency as `unresolved` and make no quest for it (record
2026-12-19-public-data-collectors). On the real repositories that is most of the
inventory: petclinic resolves 2 dependencies and leaves 19 unresolved; jhipster
6 and 38. Those projects also cannot be checked for advisories, because only
resolved versions are queried.

A probe of Maven Central (2026-12-20) shows the chain is small and public:
`spring-boot-starter-parent-4.2.0` is 14 KB and its parent
`spring-boot-dependencies-4.2.0` is 142 KB (655 managed dependencies, 195
version properties, 46 imported BOMs, each a small POM).

## Decision (proposed)

**Resolve the version Maven would resolve, from the parent chain and imported
BOMs, with Maven's own precedence.**

1. A dependency's version is, in order: its own `<version>`; the project's
   `dependencyManagement`; then the parent chain's `dependencyManagement`
   (nearest parent first), including BOMs imported with `<scope>import</scope>`
   (depth limit 5, cycles refused).
2. Properties are inherited, and the project's own properties win over the
   parent's, as in Maven (this is how `<jackson.version>` overrides Spring Boot).
3. Parent and BOM POMs are fetched by coordinates from a **Maven repository**,
   `https://repo.maven.apache.org/maven2` by default, set by the operator with
   `collectors.maven_repository` (so an organisation can point at its own
   Nexus or Artifactory). Sources cannot choose it.
4. Parent and BOM POMs of a release are immutable, so they are cached in the
   database forever (`maven_pom` table: coordinates, body, fetched_at) and never
   fetched twice. A SNAPSHOT version is never cached or resolved.
5. A parent that is in the same repository (`relativePath`, the default
   `../pom.xml`) is read from the source as today, before trying the repository.
6. Anything that cannot be resolved (not published, a fetch fails, a limit
   reached, a version range) stays `unresolved`, never guessed. A fetch failure
   makes the inventory partial, so advisories are not paid on it (the existing
   rule), and the next run retries.
7. Politeness: one POM at a time, the same pause, a cap of 80 POM fetches per
   run (the cache means a first run for a Spring Boot project is about 50 and
   later runs 0), stop at the first 403/429.

The reported inventory marks each dependency `managedBy` (`parent:<artifact>`)
so evidence can say where a version came from.

## Consequences

- Spring Boot projects gain a full direct-dependency inventory: dependency
  quests (where policy has targets) and advisory checks for them. Projects that
  had few quests get many more; that is the intent.
- A new network host, `repo.maven.apache.org`, appears in collectors' outbound
  traffic (public package names only), alongside `raw.githubusercontent.com`
  and `api.osv.dev`. Deployment notes list all three.
- A migration adds the `maven_pom` cache table (17 is taken; this is 18).
- A Spring Boot upgrade changes many managed versions at once, so one parent
  bump can complete several dependency quests, each paid once.

## Migration

One table. Nothing existing is rewritten; inventories gain entries on the next
collection.

## Open questions

1. Is Maven Central as the default, configurable repository right? (An internal
   Nexus needs no credentials in this slice; authenticated repositories would
   be a later decision.)
2. Include imported BOMs, as proposed (needed for Jackson, Netty, JUnit and
   others that Spring Boot manages through BOMs)? It costs about 50 cached
   fetches the first time per Spring Boot release.
3. Resolve only direct dependencies, as proposed, not the transitive tree?

## Answers to the questions (user, 2026-12-20)

1. Maven Central as the default repository, configurable: agreed.
2. Imported BOMs are included: agreed.
3. Direct dependencies only, not the transitive tree: agreed.
