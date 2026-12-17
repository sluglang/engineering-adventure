# Engineering Adventure
## Functional Brief — Version 0.1

**Status:** Proposed  
**Implementation language:** Slug  
**Project name:** `engineering-adventure`  
**Tagline:** Every project has a quest.

---

## 1. Vision

Engineering Adventure is a self-hosted, gamified engineering improvement platform designed to encourage software development teams to take ownership of the health, maintainability and modernization of their software projects.

It transforms otherwise routine and frequently deprioritized engineering work into a collaborative adventure involving quests, rewards, achievements, seasonal competitions, promotional events and individual recognition.

Engineering Adventure is not a compliance management system, an employee productivity monitoring tool or a replacement for existing engineering tools.

It provides an engaging presentation of real engineering information, encouraging developers to proactively discover and undertake valuable engineering improvements.

**The underlying engineering intelligence is serious. The presentation is deliberately playful.**

## 2. Objectives

The application should encourage:

- Regular dependency upgrades.
- JVM and runtime modernization.
- Framework and build tooling upgrades.
- Static analysis remediation.
- Security vulnerability remediation.
- Removal of obsolete and unsupported technologies.
- Sustained engineering health.
- Collaboration within and between teams.
- Recognition of valuable individual contributions.
- Collective ownership of software quality.

The application should also provide engineering leadership and architecture teams with visibility into the technology estate and its improvement over time.

## 3. Founding principles

The following principles govern the design and implementation:

1. Projects earn points.
2. Teams own projects and share in their success.
3. Every project has a dynamically calculated potential score.
4. Individuals receive positive recognition but are never competitively ranked.
5. Engineering health is independent of game rewards.
6. Engineering improvements are detected automatically wherever possible.
7. Participation must not introduce additional administrative work for developers.
8. Architecture guides priorities through opportunities, promotions and collaborative campaigns.
9. The application celebrates accomplishments rather than publicly shaming poor performance.
10. Missing, incomplete or stale engineering information must never be represented as healthy engineering state.
11. Existing engineering tools and workflows remain authoritative.
12. Game mechanics must not encourage unsafe upgrades, unnecessary changes or bypassing quality controls.

---

## 4. Terminology

The application uses adventure-themed terminology in its presentation while maintaining straightforward engineering terminology within its domain model.

| Domain concept | Presentation terminology |
|---|---|
| Engineering team | Guild |
| Software project | Project / Adventurer |
| Engineering improvement opportunity | Quest |
| Outstanding improvement rewards | Unclaimed Treasure |
| Experience points | XP |
| Promotional reward | Special |
| Promotional catalogue | Trading Post |
| Organization-wide campaign | Expedition |
| Major collaborative challenge | Boss Battle |
| Individual recognition | Honour |
| Permanent accomplishment | Achievement |
| Competition period | Season |
| Application administrator | Game Master |
| Public celebration area | Hall of Fame |

Adventure terminology should enhance the experience without obscuring the actual engineering objectives.

---

## 5. Core domain

### 5.1 Guilds

A guild represents an engineering team.

A guild has:

- A stable identity.
- A name and description.
- An optional motto.
- A customizable crest.
- Optional guild colours.
- A collection of owned projects.
- Current and historical seasonal scores.
- Engineering health summaries.
- Achievements and championship history.

Guild scores are derived from points earned by their projects.

Guilds do not independently manufacture engineering XP.

Guild membership and project ownership are distinct relationships.

### 5.2 Projects

A project is the fundamental unit of engineering observation, improvement and scoring.

A project may represent an application, service, library, infrastructure component or other independently maintained software deliverable.

Each project has:

- A stable identity.
- A name and description.
- An owning guild.
- One or more engineering data sources.
- A technology inventory.
- Current engineering observations.
- Historical engineering observations.
- Engineering improvement opportunities.
- Lifetime and seasonal XP.
- Potential and promotional XP.
- Engineering health indicators.
- Achievements and engineering history.

A project may receive observations from multiple systems, repositories and pipelines.

The application must not assume that a project corresponds to exactly one Git repository or CI/CD pipeline.

### 5.3 Ownership

Project ownership must be historically traceable.

When a project changes guild:

- The project's identity remains unchanged.
- Lifetime XP and project achievements remain with the project.
- Previously awarded seasonal XP remains attributed to the guild that earned it.
- Future XP contributes to the new owning guild.
- Current engineering health and available opportunities contribute to the new guild's portfolio.

Ownership changes must not duplicate or erase engineering accomplishments.

### 5.4 People

People are optional participants in the recognition system.

A person may be associated with:

- One or more external engineering identities.
- A guild.
- Recognized engineering contributions.
- Individual honours.
- Recognition visibility preferences.

The application must not calculate individual productivity scores, competitive XP totals or individual leaderboards.

A person may receive recognition for contributing to a project outside their own guild.

---

## 6. Engineering intelligence

Engineering intelligence is the foundation of the application.

The system collects factual information about projects from external engineering systems and evaluates that information against configured engineering objectives.

Collection, engineering state evaluation and game mechanics must remain logically separate.

### 6.1 Engineering observations

An observation represents information obtained from an engineering source at a particular point in time.

Observation types should include:

- Dependency inventories.
- Dependency release metadata.
- Security vulnerabilities.
- Static analysis findings.
- Quality gate results.
- JVM versions.
- Compilation targets.
- Production runtime versions.
- Framework versions.
- Build tool versions.
- Container base images.
- Build results.
- Deployment events.
- Source code revisions.
- Pull requests and contribution information.

Observations should include sufficient provenance to establish:

- Which project they describe.
- Which collector supplied them.
- When the information was observed.
- When it was collected.
- The associated revision, build or deployment, where available.
- Whether the observation is complete.
- Whether it remains sufficiently current.

Observations must be independently identifiable and safe to ingest more than once.

### 6.2 Engineering state

The system derives the current known state of a project from its observations.

Different aspects of a project's state may originate from different sources and have different freshness guarantees.

For example, dependency information may come from GitHub Actions, static analysis information from SonarQube and production runtime information from deployment metadata.

The system must preserve the distinction between:

- Known and current information.
- Known but stale information.
- Unknown information.
- Unavailable information.
- Information that is not applicable to the project.

A collection failure must not erase the last successfully observed state.

### 6.3 Technology catalogue

The application maintains a configurable catalogue of technologies relevant to the organization.

Technologies may include:

- Java and other language runtimes.
- Spring Boot and other application frameworks.
- Hibernate and persistence libraries.
- Maven and Gradle.
- Operating system and container base images.
- Other important libraries and dependencies.

Technology policies may define:

- Minimum acceptable versions.
- Recommended target versions.
- Approved release lines.
- Support status.
- End-of-life dates.
- Relevant modernization objectives.
- Compatibility constraints.
- Associated scoring rules.

The latest publicly available version is not necessarily the organization's desired version.

Approved technology targets must be configurable independently of the application release cycle.

---

## 7. Data collectors

Collectors retrieve information from external systems and transform it into normalized engineering observations.

Collectors must not contain game rules, calculate XP or award achievements.

### 7.1 GitHub collector

GitHub and GitHub Actions are first-class integration targets.

The GitHub collector should eventually support:

- Repository information.
- Default branch and revision information.
- Pull requests.
- Merged changes.
- Contribution attribution.
- GitHub Actions workflow runs.
- Build results.
- Workflow artifacts.
- Deployment information where available.
- Dependency inventories where accessible.
- Security findings where authorized.

The integration must support organizations using GitHub Actions as their primary CI/CD platform.

### 7.2 Jenkins collector

The Jenkins collector should eventually support:

- Job and pipeline information.
- Build status.
- Build revisions.
- Build artifacts.
- Deployment information.
- Dependency inventory artifacts.
- Runtime and environment metadata.

The application should support Jenkins and GitHub Actions operating independently or alongside one another.

### 7.3 SonarQube collector

The SonarQube collector should support:

- Project identification.
- Static analysis findings.
- Stable finding identifiers where available.
- Finding categories and severity.
- Finding lifecycle and resolution.
- Quality gate results.
- Analysis timestamps and associated revisions where available.

Individual findings should be collected where practical, rather than relying exclusively on aggregate counts.

The system should distinguish genuine remediation from suppression, accepted risk, changed analysis configuration and findings no longer reported by a scanner.

### 7.4 Dependency collectors

Dependency information should preferably be obtained from resolved dependency inventories, including Software Bills of Materials such as CycloneDX documents.

Dependency collectors should distinguish between direct and transitive dependencies where the source provides that information.

An SBOM may be retrieved from GitHub Actions, Jenkins or another source, or submitted directly to the application.

Release metadata collectors should support determining available dependency versions and evaluating them against organizational policies.

Maven repositories are an initial target.

### 7.5 Push and pull collection

The architecture should accommodate both:

- Periodic polling of external APIs.
- Submission of observations or notification events by external systems.

The first implementation may use polling where it is simpler.

Collection must support bounded concurrency, timeouts, retries, pagination, authentication and rate-limit handling as appropriate.

Collector failures must remain isolated from the remainder of the application.

### 7.6 Future collectors

The architecture should accommodate additional collectors without requiring changes to the core game mechanics.

Potential future integrations include Datadog, other CI/CD platforms, additional package ecosystems, operational telemetry and security tooling.

Datadog is not required for the initial implementation.

### 7.7 Simulator

A simulated engineering organization is a first-class product capability.

The simulator should generate realistic:

- Guilds and projects.
- Technology inventories.
- Dependency upgrades.
- Static analysis findings and remediation.
- JVM migrations.
- Security vulnerability discoveries and remediation.
- Engineering contributions.
- Successful and failed collections.
- Project ownership changes.

The simulator should exercise the same observation ingestion and game-processing mechanisms used by real collectors.

It should support deterministic execution through a configurable random seed and simulated clock where practical.

Simulation data must be clearly identified and isolated from real engineering data.

The application must provide a useful demonstration without requiring access to corporate engineering systems.

---

## 8. Opportunities and quests

An opportunity represents a discoverable engineering improvement that a project can undertake.

In the user interface, opportunities are presented as quests.

### 8.1 Opportunity definition

An opportunity should describe:

- Its stable identity.
- Its associated project.
- Its category.
- Its current engineering condition.
- Its desired engineering condition.
- Its completion criteria.
- Its supporting engineering evidence.
- Its discovery date.
- Its current status.
- Its base reward.
- Its applicable promotional rewards.
- Its related engineering resources.

Examples include:

- Upgrade a dependency to an approved release.
- Resolve a static analysis finding.
- Remove an unused dependency.
- Resolve a security vulnerability.
- Upgrade a JVM to an approved LTS release.
- Modernize a framework.
- Remove an unsupported technology.

Opportunities should be discovered automatically by evaluating current engineering state against configured policies.

### 8.2 Completion conditions

An opportunity may have one or more independently verifiable completion conditions.

For example, a JVM modernization quest may require:

- An updated build JVM.
- An updated compilation target.
- Successful CI tests.
- An updated packaged runtime.
- Verified deployment of the desired production runtime.

Completion conditions depend on the particular opportunity and the configured engineering policy.

The application must not assume that merging a pull request proves a production runtime has been upgraded.

Quest progress may be derived automatically from satisfied completion conditions.

### 8.3 Opportunity lifecycle

An opportunity may be:

- Available.
- Partially satisfied.
- Completed.
- Withdrawn.
- Superseded.
- Unverifiable due to missing or stale evidence.

An opportunity that disappears because of a policy change, collector failure, scanner configuration change or accepted risk must not automatically be considered completed.

A completed opportunity must be supported by appropriate engineering evidence.

### 8.4 Developer interaction

Developers should not be required to:

- Formally accept quests.
- Manually report completion.
- Submit screenshots or evidence for routine improvements.
- Create tickets exclusively for the game.
- Maintain separate progress records.

Developers continue using their existing engineering workflows.

The application detects improvements automatically and awards recognition accordingly.

---

## 9. Game economy

### 9.1 Experience points

XP represents recognized engineering accomplishments.

Points are earned by projects and aggregated to guilds.

The application must distinguish the following metrics:

| Metric | Definition |
|---|---|
| Lifetime XP | All XP historically earned by a project |
| Season XP | XP earned during a particular competition period |
| Potential XP | Base value of currently available eligible opportunities |
| Bonus XP | Additional available rewards from active promotions |
| Claimable XP | Potential XP plus Bonus XP |
| Engineering Health | Independent measurement of current engineering condition |

These terms should be used consistently throughout the application.

### 9.2 Potential XP

Every project has a dynamic potential score.

Potential XP is derived from currently actionable engineering opportunities rather than maintained as an independent manually edited value.

Potential XP may change when:

- A new dependency release becomes available.
- A vulnerability is discovered.
- A new static analysis finding appears.
- An approved technology target changes.
- An opportunity is completed.
- An opportunity becomes obsolete or is superseded.

Bonus XP changes independently as promotions begin and end.

Potential XP can be aggregated across projects to provide guild-level and organization-wide views.

The application presents this information as **Unclaimed Treasure**.

Unknown or stale engineering state must be clearly identified when presenting potential scores.

### 9.3 Scoring rules

Scoring rules must be configurable.

Illustrative initial rewards:

| Improvement | Base XP |
|---|---:|
| Dependency patch upgrade | 5 |
| Minor dependency upgrade | 15 |
| Major dependency upgrade | 50 |
| Remove an obsolete dependency | 10 |
| Minor static analysis finding | 5 |
| Major static analysis finding | 20 |
| Critical static analysis finding | 50 |
| High-severity vulnerability remediation | 75 |
| Critical vulnerability remediation | 150 |
| JVM security patch | 15 |
| JVM LTS migration | 200 |
| Major framework migration | 200 |
| Migration away from an unsupported runtime | 300 |

These values are initial defaults for simulation and experimentation, not finalized economic policy.

Scoring rules should allow the application to accommodate different technology ecosystems and organizational priorities.

### 9.4 XP ledger

Awarded XP must be recorded in a durable, append-only logical ledger.

Each award should identify:

- The project.
- The owning guild at the time of attribution.
- The associated engineering accomplishment.
- The scoring rule and its version.
- Base XP.
- Promotional XP.
- Applicable promotions.
- The season.
- The award timestamp.

Duplicate observations, collector retries and application restarts must not duplicate awards.

Historical rewards must not silently change when scoring policies change.

Explicit corrections should be represented as auditable ledger adjustments.

### 9.5 Preventing abuse

The game must discourage behaviours that increase scores without delivering genuine engineering value.

Examples include:

- Introducing problems and subsequently fixing them.
- Repeatedly removing and reintroducing dependencies.
- Performing unnecessary intermediate upgrades.
- Suppressing static analysis findings.
- Repeatedly claiming credit for the same vulnerability.
- Bypassing quality gates.
- Changing scanner configuration to make findings disappear.

The scoring engine should recognize net engineering improvement and retain enough historical information to prevent straightforward duplicate rewards.

Related opportunities may overlap. The system must define whether rewards legitimately stack or represent alternative rewards for the same accomplishment.

### 9.6 Levels

Projects may progress through levels as they accumulate lifetime XP.

Levels are permanent indicators of historical accomplishments, not indicators of current engineering health.

Level thresholds and titles should be configurable.

Leveling must not affect the underlying scoring rules or the engineering value of opportunities.

---

## 10. Promotions and the Trading Post

Promotions are temporary incentives that increase the XP available for selected engineering improvements.

They provide architecture and engineering leadership with a playful mechanism for communicating priorities.

### 10.1 Promotion definition

A promotion may define:

- A name and description.
- Promotional artwork.
- Start and end times.
- Eligible opportunity categories.
- Eligible technologies.
- Eligible projects or guilds.
- Reward multipliers or fixed bonuses.
- Completion eligibility rules.

Promotion examples include:

- JVM Extravaganza — double XP on approved LTS migrations.
- Bug Bounty Bonanza — triple XP on selected static analysis fixes.
- Patch Madness — double XP on dependency patches.
- Spring Cleaning — bonus XP on Spring Boot modernization.
- Clearance Sale — bonus XP for eliminating unsupported technologies.

### 10.2 Promotion rules

Promotions must not alter base engineering health measurements.

Base and promotional XP must remain separately identifiable.

The initial policy should apply the single best eligible promotion rather than automatically stacking overlapping promotions.

The applicable reward must be deterministic and auditable.

Fractional multipliers must use a documented rounding policy.

Promotion eligibility must not encourage rushed or unsafe deployments. Any grace period for work already underway must be explicitly configured rather than inferred.

### 10.3 Trading Post

The Trading Post presents current and upcoming promotions in the style of an entertaining grocery store flyer.

It should support:

- Weekly specials.
- Monthly specials.
- Featured deals.
- Seasonal themes.
- Promotional countdowns.
- Regular versus promotional reward comparisons.
- Personalized guild flyers.

A personalized flyer should show which opportunities apply to the guild's actual projects and how much additional XP is available.

The Trading Post is a defining feature of the product and should receive particular attention to visual polish and humour.

---

## 11. Expeditions

Expeditions represent collaborative engineering campaigns involving multiple projects and guilds.

Examples include:

- The Java Renaissance.
- Operation Zero CVE.
- The Great Spring Migration.
- The Legacy Expedition.

Expeditions may have:

- A name and engineering objective.
- A narrative and themed artwork.
- Eligibility criteria.
- Participating projects and guilds.
- Start and end dates.
- Completion conditions.
- Collective progress.
- Intermediate milestones.
- Completion rewards.
- Collectible achievements.

Major expeditions may be presented as boss battles.

For example, each project migrated to an approved JVM release may contribute towards defeating the Legacy Runtime Leviathan.

Boss health and expedition progress must be derived from verified engineering accomplishments.

Expeditions should emphasize collaboration rather than individual competition.

Campaign rewards must be attributed to participating projects using explicit allocation rules, preserving the principle that projects earn XP.

The fantasy narrative must never obscure the real engineering objective.

---

## 12. Seasons and competitions

Seasons provide bounded periods of friendly competition.

A season may define:

- A name and theme.
- Start and end dates.
- Applicable scoring policies.
- Competition categories.
- Initial opportunity baselines.
- Championship awards.

Closing a season preserves its historical results.

A new season starts without resetting lifetime project XP or permanent achievements.

### 12.1 Competition categories

The application should eventually support several independent forms of recognition:

| Competition | Measurement |
|---|---|
| Grand Champion | Highest seasonal XP |
| Health Champion | Healthiest eligible project portfolio |
| Comeback Champion | Greatest engineering health improvement |
| Quest Champion | Highest completion of eligible baseline opportunities |
| Legendary Project | Outstanding project accomplishments |
| Guardian | Sustained engineering health |

Multiple competition categories allow teams with different portfolio sizes and starting conditions to participate meaningfully.

Normalized competition rules must account for newly discovered external opportunities, ownership changes, incomplete data and projects with no outstanding opportunities.

The initial implementation may begin with seasonal XP standings before introducing more sophisticated normalized competitions.

---

## 13. Engineering health

Engineering health is separate from XP and represents the current known engineering condition of a project.

Initial health dimensions include:

- Dependency freshness.
- Code quality.
- Security.
- Platform modernization.

Engineering health calculations must be transparent, configurable and explainable.

Promotional XP, levels and achievements must not affect health calculations.

Health may improve or deteriorate independently of historical accomplishments.

Unknown or inapplicable dimensions must be handled explicitly.

Portfolio health aggregation must have documented weighting and completeness rules.

The first implementation should prioritize accurate individual engineering attributes over inventing an arbitrary composite health percentage.

Projects that maintain excellent engineering health should remain eligible for positive recognition even when few improvement opportunities remain.

---

## 14. Achievements and individual honours

### 14.1 Project achievements

Achievements recognize permanent or significant project accomplishments.

Examples include:

- Zen Master — no outstanding actionable engineering opportunities, based on complete and current observations.
- The Immortal — sustained excellent engineering health.
- Legacy Slayer — elimination of unsupported technology.
- The Renaissance — completion of a major modernization campaign.
- The Leviathan's Bane — participation in a completed expedition.

Achievements may be represented by collectible medals, shields, coins and trophies.

Projects retain their achievements when ownership changes.

### 14.2 Individual honours

Individual honours recognize positive contributions by people.

They are deliberately separate from competitive scoring.

Illustrative honours:

| Honour | Accomplishment |
|---|---|
| The Time Traveller | Contribute to a multi-generation JVM migration |
| The Necromancer | Modernize a long-neglected technology |
| The Guardian | Help resolve a significant security vulnerability |
| The Janitor | Help eliminate longstanding static analysis findings |
| The Good Neighbour | Help another guild complete a quest |
| The Duck Whisperer | Help another developer solve a difficult problem |
| The Trailblazer | Pioneer a modernization initiative |
| The Bargain Hunter | Complete work across multiple promotions |
| The Archaeologist | Remove obsolete dependencies or infrastructure |
| The Silent Hero | Help sustain excellent engineering health |
| The Slugger | Contribute to a particularly significant engineering improvement |

Honours should feel collectible, memorable and occasionally surprising.

Secret honours may be revealed only when awarded.

### 14.3 Recognition sources

Recognition may be:

- Automatically derived from verified contribution information.
- Nominated by peers.
- Awarded by a game master.

Multiple people may receive recognition for a single engineering accomplishment.

Project XP must still be awarded only once.

Automated attribution must acknowledge that Git authorship and pull request metadata do not necessarily describe everyone who contributed to an accomplishment.

Peer nominations should accommodate mentoring, reviewing, investigation, collaboration and other valuable contributions not readily captured by engineering tools.

### 14.4 Recognition privacy

Public individual recognition must be opt-in.

People should be able to control whether their honours appear in:

- Public celebration feeds.
- Hall of Fame displays.
- Television spectator mode.

There must be no individual leaderboards, negative awards, comparative productivity metrics or public rankings based on the number of honours received.

---

## 15. User interface

The current refined Google Stitch design is the initial visual baseline.

The implementation should preserve its established design system, visual identity, navigation, typography and overall atmosphere.

The static mockups contain illustrative data and are not authoritative definitions of application behaviour.

Where a mockup conflicts with this functional brief, the functional brief takes precedence.

### 15.1 Site map

| Area | Route | Purpose |
|---|---|---|
| Adventure Headquarters | `/` | Main entrance and personalized overview |
| Activity | `/activity` | Engineering accomplishments and celebrations |
| Guild Hall | `/guilds` | Guild directory |
| Guild HQ | `/guilds/:id` | Guild portfolio and accomplishments |
| Projects | `/projects` | Project directory |
| Project Character Sheet | `/projects/:id` | Detailed project profile |
| Quest Board | `/quests` | Available engineering opportunities |
| Quest Detail | `/quests/:id` | Actionable engineering information |
| Trading Post | `/trading-post` | Promotions and flyers |
| Expeditions | `/expeditions` | Collaborative campaigns |
| Expedition Detail | `/expeditions/:id` | Campaign objectives and progress |
| Hall of Fame | `/hall-of-fame` | Competition and recognition |
| Trophy Cabinet | `/me` | Personal honours and preferences |
| Season Chronicle | `/seasons/:id` | Historical competition results |
| Spectator | `/spectator` | Full-screen presentation |
| Game Master's Office | `/admin` | Application administration |

These routes are proposed initial conventions. Additional routes may be introduced as appropriate.

### 15.2 Adventure Headquarters

The homepage should answer three questions:

- How is my guild doing?
- What can we accomplish next?
- What have we accomplished recently?

The homepage includes current season information, guild status, featured opportunities, Unclaimed Treasure, active promotions, expedition progress and recent celebrations.

Organization-wide statistics and standings should not overwhelm the primary experience.

### 15.3 Guild Hall and Guild HQ

The Guild Hall presents engineering teams and their identities.

Guild HQ provides:

- Guild identity and motto.
- Owned projects.
- Seasonal XP.
- Potential and bonus XP.
- Portfolio health.
- Available quests.
- Personalized promotional flyers.
- Recent accomplishments.
- Guild achievements and history.

### 15.4 Project directory

The project directory provides searchable and filterable access to the software estate.

It should support card and compact table presentations where practical.

Projects may be filtered by guild, technology, available XP, health, promotions and collection status.

### 15.5 Project Character Sheet

The Project Character Sheet combines game progression with practical engineering information.

It includes:

- Project identity and owning guild.
- Lifetime XP and level.
- Seasonal XP.
- Unclaimed Treasure.
- Engineering attributes.
- Current technology inventory.
- Featured opportunities.
- Achievements.
- Collection freshness.

Detailed project views should include:

- Overview.
- Quests.
- Dependencies.
- Code Quality.
- Platform.
- Achievements.
- History.
- Data Sources.

Engineering detail views should provide links to the authoritative source systems.

### 15.6 Quest Board and Quest Detail

The Quest Board provides discoverable and filterable engineering opportunities.

Quest details explain:

- What needs to change.
- Why it matters.
- Current and desired conditions.
- Completion criteria and progress.
- Base and promotional rewards.
- Relevant prerequisites.
- Associated engineering evidence.
- Links to engineering tools.

Quest completion must not require manual game administration by developers.

### 15.7 Trading Post

The Trading Post should resemble a vintage promotional flyer within the adventure-themed application.

It should use distinctive illustrations, bold promotional typography, seasonal themes and humorous advertising copy.

Promotions must remain understandable and actionable despite their playful presentation.

### 15.8 Expeditions

The expeditions area presents organization-wide engineering campaigns.

Expedition details display campaign artwork, objectives, progress, milestones, participating guilds, project contributions and rewards.

### 15.9 Hall of Fame

The Hall of Fame contains:

- Guild standings.
- Championship history.
- Project achievements.
- Individual honours.
- Recent celebrations.

Individual honours must remain visually and logically separate from competitive guild standings.

### 15.10 Personal Trophy Cabinet

The Trophy Cabinet provides a personal collection of honours and their associated accomplishments.

It also provides recognition visibility preferences.

It must not contain individual productivity scores or competitive rankings.

### 15.11 Game Master's Office

The administration area provides management of:

- Guilds and projects.
- Ownership.
- People.
- Collectors.
- Technology policies.
- Scoring rules.
- Promotions.
- Expeditions.
- Seasons.
- Achievements.
- Honour nominations.
- Simulation.
- Collection diagnostics.

Administrators should be able to preview the effect of a proposed promotion or scoring change before publishing it.

The administrative interface should be practical and less decorative than the main application.

Configuration files may initially provide administrative capabilities before dedicated UI functionality is implemented.

---

## 16. Spectator experience

The application provides a dedicated full-screen spectator mode suitable for office televisions.

The experience is separate from ordinary interactive website navigation.

It rotates through screens such as:

- Guild championship standings.
- Weekly promotional flyers.
- Featured monthly promotions.
- Expedition and boss battle progress.
- Project achievements.
- Individual honours.
- Project level-up celebrations.
- Organization-wide engineering accomplishments.
- Season countdowns.

Significant accomplishments may temporarily interrupt the rotation with a celebratory animation.

Individual screens should have one dominant focal point and be readable from several metres away.

The layout should support full-viewport sizing and landscape 16:9 displays without fixed pixel height assumptions.

The spectator experience should support both organization-wide and guild-specific presentations.

Only sanitized, positive and appropriately authorized information may be displayed.

No detailed vulnerabilities, sensitive infrastructure information, negative individual information or public shaming should appear.

A future native macOS screensaver may consume the same presentation capabilities. Implementing the native screensaver is outside the initial scope.

---

## 17. Visual identity

The application should follow the refined Stitch design system.

### Signature colours

| Colour | Value |
|---|---|
| Deep Forest Green | `#18251F` |
| Moss Green | `#293D32` |
| Antique Gold | `#D8BC78` |
| Warm Parchment | `#F3EAD6` |
| Steel Blue | `#7197BD` |
| Muted Purple | `#927AB5` |

### Typography

- Gelasio for display typography and storytelling.
- Lato for application interfaces and descriptions.
- Red Hat Mono for technical information and numeric values.

Dark mode is the primary visual direction, with a complementary light mode.

The design should balance a sophisticated engineering interface with an adventure guild aesthetic.

Use restrained decorative treatments, distinctive collectible artwork, guild crests, compass motifs and occasional thematic illustrations.

The Trading Post, expeditions, achievements and spectator celebrations may be more visually expressive than ordinary engineering information pages.

The application should remain accessible, responsive and usable with reduced motion.

---

## 18. Application architecture

Engineering Adventure should be implemented as a standalone Slug application.

It should consume the existing Slug ecosystem rather than introduce project-specific language conventions or unnecessary infrastructure.

The application should initially be a modular monolith.

### 18.1 Logical components

The application should contain distinct logical components responsible for:

**Collectors**

Retrieve, validate and normalize external engineering information.

**Engineering Intelligence**

Maintain engineering observations, provenance, historical state and current project state.

**Opportunity Engine**

Discover opportunities and evaluate their current conditions, desired conditions and completion evidence.

**Game Engine**

Evaluate scoring rules, promotions, achievements, expeditions, seasons and honours.

**Persistence**

Maintain durable observations, domain state, engineering events and XP transactions.

**Presentation**

Provide web interfaces, engineering detail views, administration and spectator experiences.

**Simulator**

Generate synthetic engineering observations through the normal collection interface.

### 18.2 Processing model

The conceptual processing flow is:

```text
External engineering systems
             |
          Collectors
             |
    Normalized observations
             |
    Project engineering state
             |
    Opportunity evaluation
             |
    Verified engineering events
             |
        Game mechanics
             |
   XP, achievements and honours
             |
       Application views
```

Engineering intelligence must remain useful independently of game mechanics.

Game presentation must not determine engineering truth.

### 18.3 Implementation technology

Use existing Slug capabilities and standard clutches wherever practical.

Expected capabilities include:

- HTTP server and routing.
- HTTP fetch clutch for external API integration.
- JSON parsing and serialization.
- Database access.
- Structured concurrency.
- Channels and timers.
- Mustache templating.
- Clutch packaging.
- Existing testing facilities.

SQLite is the proposed initial database.

Use server-rendered HTML and HTMX for ordinary application interactions, with small amounts of browser-side JavaScript where justified.

Avoid introducing a separate frontend application runtime without a demonstrated requirement.

### 18.4 Standard project conventions

Follow the current standard Slug project directory structure.

Do not invent an Engineering Adventure-specific project layout.

Before creating the project structure, inspect the current Slug documentation, project initialization facilities and existing example applications.

Use the documented Slug conventions for:

- Project initialization.
- Manifests.
- Modules.
- Dependencies.
- Tests.
- Resources.
- Documentation.
- Packaging.

The exact structure and available APIs must be established from the current Slug implementation rather than assumed from older examples.

---

## 19. Persistence and reliability

The application should persist:

- Guilds and project identities.
- Ownership history.
- People and external identity mappings.
- Collector configuration.
- Engineering observations.
- Derived engineering state.
- Opportunities and their lifecycle.
- Verified engineering events.
- XP transactions.
- Promotions.
- Expeditions.
- Seasons.
- Achievements.
- Honours and nominations.
- Recognition preferences.

Raw observations should be retained according to a configurable retention policy, allowing engineering decisions to be investigated or replayed.

Observation ingestion and reward processing must be idempotent.

Related persistence operations must be transactional where required to avoid awarding points without recording their supporting accomplishment, or vice versa.

Application restarts must not result in duplicated rewards or lost engineering history.

Persistence migrations should use existing Slug database tooling where available.

The exact database schema is an implementation responsibility rather than part of this functional brief.

---

## 20. Security and privacy

The application will potentially consume private corporate engineering information.

Security must be considered from the beginning.

Requirements include:

- Read-only and least-privilege collector credentials wherever possible.
- Secure external API communication.
- Credentials supplied through appropriate configuration or secrets mechanisms.
- No credentials in source control, demonstration data or application logs.
- Authentication and authorization for administrative functionality.
- Separation of ordinary users and game masters.
- Authorization for sensitive engineering data.
- Sanitized spectator presentation data.
- Configurable individual recognition visibility.
- Appropriate handling of untrusted external content.
- Auditable administrative changes affecting game economics.

The application must not execute instructions embedded in repository descriptions, issue text, build artifacts or other collected content.

External data must be treated as data.

Initial local demonstrations may use simplified authentication, but the application must not be exposed to a corporate network or real private engineering data without suitable deployment security.

Corporate SSO integration may be introduced after the initial implementation.

---

## 21. Distribution and deployment

Engineering Adventure should be distributable as a versioned executable Slug clutch.

The primary container deployment model should use the standard Slug Docker image.

Conceptually:

```bash
docker run --rm \
  -p 8080:8080 \
  -v adventure-data:/data \
  -v ./config:/config:ro \
  <slug-image> \
  slug run <engineering-adventure-clutch>
```

The exact command, arguments, dependency configuration and paths must follow the current Slug CLI and container distribution conventions.

The application should not require a dedicated application Docker image unless a demonstrated deployment requirement emerges.

Production deployments should use pinned runtime and application artifacts with integrity verification.

Persistent data must survive container replacement.

All required application templates, stylesheets, JavaScript, fonts and artwork should be bundled with the application where licensing permits.

The deployed application should not require Node.js, external CSS CDNs, external font services or Google-hosted design assets.

A demonstration configuration should allow the application to be started with a simulated engineering organization and no external API credentials.

Packaging and container execution should be exercised early in development.

---

## 22. Initial implementation scope

The initial objective is a functioning, visually compelling vertical slice of the complete product.

It should be possible to launch Engineering Adventure, observe a simulated engineering organization, discover opportunities, complete simulated improvements, earn points and see the results reflected throughout the application.

### Milestone 1 — Foundation

- Initialize a standard Slug project.
- Establish project documentation and tests.
- Verify the required standard clutches.
- Establish configuration and persistence.
- Create guild and project identities.
- Establish the normalized observation model.
- Verify local execution and clutch packaging.

### Milestone 2 — Engineering world

- Implement simulated collectors.
- Populate a demonstration engineering organization.
- Maintain current and historical engineering state.
- Implement dependency, static analysis and JVM observations.
- Support data freshness and collector failure states.

### Milestone 3 — Core game economy

- Discover engineering opportunities.
- Calculate Potential XP.
- Evaluate completion criteria.
- Generate verified engineering events.
- Award XP through an idempotent ledger.
- Aggregate project rewards to guilds.
- Support seasonal scoring.
- Implement initial project achievements.

### Milestone 4 — Playable application

- Extract reusable components from the Stitch design.
- Establish the application shell and theme.
- Implement Adventure Headquarters.
- Implement Guild Hall and Guild HQ.
- Implement the Project Directory and Character Sheet.
- Implement the Quest Board and Quest Detail.
- Present coherent application-generated engineering data.

### Milestone 5 — Trading Post

- Implement configurable promotions.
- Calculate Bonus XP and Claimable XP.
- Generate weekly and monthly flyers.
- Generate personalized guild flyers.
- Support promotion expiry.
- Implement promotion eligibility and reward previews.

### Milestone 6 — Recognition and collaboration

- Implement individual honours.
- Support peer nominations.
- Implement the Hall of Fame.
- Implement the Trophy Cabinet.
- Introduce collaborative expeditions.
- Implement the initial spectator experience.

### Milestone 7 — Real engineering integrations

- Implement GitHub and GitHub Actions collection.
- Implement Jenkins collection.
- Implement SonarQube collection.
- Implement dependency inventory ingestion.
- Implement Maven release metadata collection.
- Verify engineering improvements against real observations.
- Establish appropriate authentication, authorization and credential handling.

### Milestone 8 — Operational readiness

- Improve administration and diagnostics.
- Validate deployment using the standard Slug Docker image.
- Establish backup and recovery procedures.
- Complete security hardening.
- Verify responsive layouts and accessibility.
- Improve operational reliability.

These milestones provide a suggested implementation sequence rather than requiring every feature in a milestone to be completed before work on another can begin.

---

## 23. Initial acceptance criteria

The first playable release should demonstrate the following scenarios.

### Scenario A — Project improvement

Given a project with an eligible dependency upgrade worth 15 XP:

When a simulated collector reports verified completion of that upgrade:

Then:

- The opportunity becomes completed.
- The project receives 15 XP.
- Its owning guild's seasonal score increases by 15 XP.
- The corresponding Potential XP is removed.
- The accomplishment appears in the activity feed.
- Reprocessing the observation does not duplicate the award.

### Scenario B — Promotional reward

Given a JVM upgrade worth 200 base XP and an eligible double-XP promotion:

Then the opportunity displays:

- Potential XP: 200.
- Bonus XP: 200.
- Claimable XP: 400.

When verified completion occurs during the promotion's eligibility period:

Then the project receives 400 XP, recorded as 200 base XP and 200 promotional XP.

### Scenario C — Promotion expires

Given an outstanding opportunity with an active promotional bonus:

When the promotion expires without eligible completion:

Then:

- The Bonus XP is removed.
- The base Potential XP remains.
- No previously earned points are changed.
- Engineering health remains unaffected.

### Scenario D — Collector failure

Given a project with previously collected static analysis findings:

When its SonarQube collector fails:

Then:

- Existing observations are retained.
- The collection failure is visible.
- Data freshness is evaluated appropriately.
- Findings are not automatically considered resolved.
- No remediation XP is awarded.

### Scenario E — Project ownership changes

Given a project with historical XP and achievements:

When ownership is transferred to another guild:

Then:

- Project lifetime XP remains unchanged.
- Project achievements remain unchanged.
- Historical guild attribution remains unchanged.
- Future rewards contribute to the new guild.

### Scenario F — Individual honour

Given multiple people contributing to a verified engineering improvement:

When the improvement is completed:

Then:

- Project XP is awarded once.
- Multiple contributors may receive appropriate honours.
- No individual competitive XP is awarded.
- Public recognition respects each recipient's preferences.

### Scenario G — New external opportunity

Given a project using an approved dependency:

When new release metadata or vulnerability information creates an eligible improvement opportunity:

Then:

- A new quest appears automatically.
- Potential XP increases appropriately.
- Previously earned XP remains unchanged.
- The change is visible without manual quest creation.

### Scenario H — Demonstration deployment

Given a supported standard Slug runtime or Docker image:

When the Engineering Adventure clutch is launched in demonstration mode:

Then:

- The application starts without corporate API credentials.
- A simulated engineering organization is available.
- Guilds, projects and quests are visible.
- Simulated engineering improvements produce genuine game events.
- The Trading Post and standings reflect the same underlying application state.
- Persistent data survives an application restart.

---

## 24. Non-goals for the initial release

The following are not required for the first implementation:

- Native macOS screensaver.
- Datadog integration.
- Comprehensive support for every package ecosystem.
- Individual productivity analytics.
- Automated dependency upgrade pull requests.
- Automated code remediation.
- Jira ticket management.
- Mandatory engineering workflow changes.
- Complex RPG combat simulation.
- Distributed microservices.
- A general-purpose game scripting language.
- A dedicated frontend application runtime.
- A dedicated application Docker image.
- Multi-tenant SaaS hosting.

The architecture should not unnecessarily prevent future expansion, but speculative functionality should not complicate the initial implementation.

---

## 25. Guidance for the implementation agent

Engineering Adventure should be treated as a real application built with Slug, not as an extension of the Slug runtime.

Before beginning implementation:

1. Review the current Slug documentation and standard project conventions.
2. Inspect the available standard clutches and their APIs.
3. Review the supplied refined Stitch design export.
4. Establish an implementation plan organized into working vertical slices.
5. Identify any missing Slug capabilities or incompatible assumptions.

During implementation:

- Prefer existing language and library capabilities.
- Keep modules small, cohesive and independently testable.
- Use explicit domain types and immutable values where appropriate.
- Separate engineering observations from game mechanics.
- Avoid speculative abstractions and unnecessary dependencies.
- Develop against simulated data before requiring corporate API access.
- Keep the application runnable throughout development.
- Write tests for scoring, promotion eligibility, opportunity lifecycle and duplicate event handling.
- Exercise packaging and distribution early.
- Maintain documentation describing the implemented application and its behaviour.
- Record significant architectural decisions and unresolved issues.
- Do not silently replace missing Slug functionality with a different implementation language or external runtime.

Proceed autonomously with ordinary tactical implementation decisions.

Escalate decisions that materially affect the product's architecture, domain semantics, security, data integrity or language/runtime requirements.

If a missing Slug capability blocks progress, document the requirement, its impact and possible solutions rather than inventing unsupported APIs.

The first implementation should favour a small, working and enjoyable application over a comprehensive but unfinished framework.

---

## 26. Definition of success

Engineering Adventure succeeds when:

- Developers can discover worthwhile engineering improvements without additional administrative effort.
- Teams can see and take ownership of their project portfolios.
- Available engineering opportunities are measurable and visible.
- Improvements are automatically detected and rewarded.
- Healthy projects receive appropriate recognition.
- Architecture can communicate priorities through entertaining promotions and collaborative campaigns.
- Individuals receive meaningful, positive recognition.
- Engineering accomplishments become visible to the wider organization.
- The application is enjoyable enough that people voluntarily engage with it.
- The application demonstrates Slug's suitability for a practical, enterprise-oriented software product.

Engineering Adventure should make engineers proud of the condition of their projects and excited about making them better.

**Every project has a quest.**