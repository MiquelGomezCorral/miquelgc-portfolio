
import { IconLink, IconCopy, Icon} from "@/app/[locale]/(utils)/(components)/Icons";
import { DownloadCV } from "@/app/[locale]/(utils)/(components)/Utils";
import { CopyrighYear, Curriculum, Email, FullName, Github, GithubLink, Linkedin, LinkedinLink, YoutubeLink, Youtube } from "@/app/[locale]/(utils)/(constants)/constants.text.d";
import { FormSendEmail } from "@/app/[locale]/(utils)/(components)/FormSendEmail";
import GlowingText from "@/app/[locale]/(utils)/(components)/GlowingText";
import { ArrowUp } from "@/app/[locale]/(utils)/(components)/ArrowUp";
import { LinkPreviewCard, LinkPreviewTrigger, type LinkPreviewCardData, type LinkPreviewKind } from "@/app/[locale]/(utils)/(components)/LinkPreview";
import CONFIG from "@/app/[locale]/(utils)/(constants)/configuration";
import { getSocialProfiles } from "@/app/[locale]/(utils)/(constants)/social-profiles";
import initTranslations from "@/app/i18n";
import { footerNameSpaces } from "@/app/[locale]/(utils)/(constants)/nameSpaces.d"

const i18nNamespaces = footerNameSpaces
// The wrapper anchors the card at the column's width; only the link inside takes the pointer.
const linkOnly = "inline-flex pointer-events-none [&>*]:pointer-events-auto"
export default async function Footer({ params }: { params: { locale: string } }) {
  const [{t, i18n}, social] = await Promise.all([initTranslations(params.locale, i18nNamespaces), getSocialProfiles()])
  const compactNumber = new Intl.NumberFormat(i18n.resolvedLanguage, { notation: "compact" })
  const stat = (count: number, label: string) => ({ value: compactNumber.format(count), label })
  const cards: Record<LinkPreviewKind, LinkPreviewCardData> = {
    cv: {
      title: Curriculum,
      handle: t("preview.cv.format"),
      description: t("preview.cv.description"),
      skeleton: { name: t("preview.cv.skeletonName"), section: t("preview.cv.skeletonSection") },
    },
    email: {
      title: t("preview.email.title"),
      handle: Email,
      description: t("preview.email.description"),
      avatarSrc: CONFIG.portraitSrc,
    },
    linkedin: {
      title: t("preview.linkedin.title"),
      handle: FullName,
      description: t("preview.linkedin.description"),
      meta: t("preview.linkedin.meta"),
      avatarSrc: CONFIG.portraitSrc,
      bannerSrc: CONFIG.linkedinBannerSrc,
    },
    github: {
      title: t("preview.github.title"),
      handle: Github,
      description: t("preview.github.description"),
      avatarSrc: social.github?.avatarUrl ?? CONFIG.portraitSrc,
      stats: social.github ? [
        stat(social.github.repos, t("preview.stats.repositories")),
        stat(social.github.followers, t("preview.stats.followers")),
      ] : undefined,
    },
    youtube: {
      title: t("preview.youtube.title"),
      handle: Youtube,
      description: t("preview.youtube.description"),
      avatarSrc: social.youtube?.avatarUrl ?? CONFIG.portraitSrc,
      bannerSrc: social.youtube?.bannerUrl ?? undefined,
      stats: social.youtube ? [
        ...(social.youtube.subscribers === null ? [] : [stat(social.youtube.subscribers, t("preview.stats.subscribers"))]),
        stat(social.youtube.videos, t("preview.stats.videos")),
      ] : undefined,
    },
  }
  return (
    <footer id="footer" className={
      "pt-10 pb-20 w-full grid lg:grid-rows-1 lg:grid-cols-11 grid-cols-1 place-items-center gap-4 max-w-[120rem] px-4 md:px-10 xl:px-48 2xl:px-64"
    }>

      <section className="lg:col-span-4 flex lg:justify-start justify-center items-center">
        <div className="flex flex-col items-center justify-center gap-6 p-4">
          <header className="flex flex-col lg:items-start items-center gap-2 max-lg:text-center">
            <h1 className="sm:flex gap-1 text-4xl font-bold max-sm:text-balance sm:text-nowrap">
              {t("contact")}<GlowingText bold className="max-sm:inline max-sm:ml-1">!</GlowingText>
            </h1>
            <p className="opacity-70 text-pretty">{t("shy")}</p>
          </header>

          {/* One column as wide as the longest link: the icons line up, and from lg no preview card covers a link. */}
          <nav className="flex flex-col gap-4 lg:self-start">
            <LinkPreviewTrigger kind="cv" side="right" className={linkOnly}>
              <DownloadCV className='active:scale-95 active:duration-75'>
                <Icon
                  src="download-document" title={Curriculum}
                  width={20} height={20}
                  text={Curriculum}
                  hover type={"color"} glowing
                />
              </DownloadCV>
            </LinkPreviewTrigger>
            <LinkPreviewTrigger kind="email" side="right" className={linkOnly}>
              <IconCopy
                src="email" title={Email}
                width={20} height={20}
                copyText={Email}
                text={Email}
                type={"color"}
                glowing
              />
            </LinkPreviewTrigger>
            <LinkPreviewTrigger kind="linkedin" side="right" className={linkOnly}>
              <IconLink
                src="linkedin" title={Linkedin}
                width={20} height={20}
                link={LinkedinLink}
                text={Linkedin}
                blank
                type={"color"}
                glowing
              />
            </LinkPreviewTrigger>
            <LinkPreviewTrigger kind="github" side="right" className={linkOnly}>
              <IconLink
                src="github" title={Github}
                width={20} height={20}
                link={GithubLink}
                text={Github}
                blank
                type={"color"}
                glowing
                className="gap-2"
              />
            </LinkPreviewTrigger>
            <LinkPreviewTrigger kind="youtube" side="right" className={linkOnly}>
              <IconLink
                src="youtube" title={Youtube}
                width={20} height={20}
                link={YoutubeLink}
                text={Youtube}
                blank
                type={"color"}
                glowing
                className="gap-2"
              />
            </LinkPreviewTrigger>
          </nav>
        </div>
      </section>

      <section className="lg:col-start-5 lg:col-span-2 w-full h-full lg:flex hidden flex-col items-center justify-end gap-2 lg:pb-16 ">
        <ArrowUp />
      </section>

      <section className="lg:col-span-4 lg:col-start-8 w-full h-full max-w-[30rem]">
        <FormSendEmail/>
      </section>

      <section className="w-full h-full flex lg:hidden flex-col items-center justify-end gap-2 pt-10">
        <ArrowUp />
      </section>

      <p className="lg:col-span-10 flex items-start justify-center gap-1 pt-4 text-xs text-miquel-white-200 opacity-50">
        <Icon src="copyright" title="Copyright" width={12} height={12} />
        {CopyrighYear} {FullName}
      </p>

      <LinkPreviewCard cards={cards} />

    </footer>
  )
}

