import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Sparkles, Users, Zap, ArrowRight, CircleCheck, BadgeCheck, Trophy, Scale, ChevronRight, Rocket } from 'lucide-react-native';
import { PERKS, InvestmentRound } from '../../constants/opportunities';
import { investmentService, Round } from '../../services/payments';
import { colors, fonts, radius, shadows, card, type } from '../../constants/theme';
import { useI18n, fmt, tx, useDirIcons } from '../../i18n';

type RoundText = { subtitle: string; badge: string; description: string; highlight: string };

/** Fırsatlar & Ekosistem Yatırımları (Stitch "Fırsatlar ve Yatırımlar") */
export default function OpportunitiesView() {
  const { t } = useI18n();
  const { Fwd, Back, Chev } = useDirIcons();
  const rt = (id: string) => tx<RoundText | undefined>(t.opps.rounds, id);
  const [rounds, setRounds] = useState<InvestmentRound[]>([]);
  useEffect(() => {
    investmentService.rounds().then((rows) =>
      setRounds(rows.map((r: Round) => ({
        id: r.id,
        title: r.title,
        subtitle: r.subtitle ?? '',
        description: r.description ?? '',
        status: r.status,
        badge: r.badge ?? undefined,
        imageUrl: r.image_url,
        targetValuation: r.target_valuation,
        minInvestment: r.min_investment,
        fundedPercent: r.funded_percent,
        closesInDays: r.closes_in_days,
        investorCount: r.investor_count,
        highlight: r.highlight,
        perks: r.perks ?? [],
      }))),
    ).catch(() => setRounds([]));
  }, []);
  const open = rounds.filter((r) => r.status === 'open');
  const completed = rounds.filter((r) => r.status === 'completed');
  const totalInvestors = rounds.reduce((n, r) => n + (r.investorCount ?? 0), 0);

  return (
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      {/* Hero */}
      <LinearGradient colors={['#2F6B57', colors.emerald]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <View style={styles.heroPill}>
          <Sparkles size={12} color="#FFFFFF" />
          <Text style={styles.heroPillText}>{t.opps.pill}</Text>
        </View>
        <Text style={styles.heroTitle}>{t.opps.title}</Text>
        <Text style={styles.heroText}>{t.opps.text}</Text>
        <View style={styles.heroStats}>
          {totalInvestors > 0 && (
            <View style={styles.heroStat}>
              <View style={styles.heroStatIcon}>
                <Users size={18} color="#FFB596" />
              </View>
              <View style={{ alignSelf: 'stretch' }}>
                <Text style={styles.heroStatLabel} numberOfLines={2}>{t.opps.partners}</Text>
                <Text style={styles.heroStatValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{fmt(t.opps.investors, { count: totalInvestors })}</Text>
              </View>
            </View>
          )}
          <View style={styles.heroStat}>
            <View style={styles.heroStatIcon}>
              <Rocket size={18} color="#9DD1BE" />
            </View>
            <View style={{ alignSelf: 'stretch' }}>
              <Text style={styles.heroStatLabel} numberOfLines={2}>{t.opps.openRound}</Text>
              <Text style={styles.heroStatValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{fmt(t.opps.projects, { count: open.length })}</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Öne çıkan tur */}
      {open.map((r) => (
        <View key={r.id} style={{ gap: 10 }}>
          <View style={styles.sectionHead}>
            <View style={styles.row}>
              <View style={styles.orangeDot} />
              <Text style={type.h2}>{t.opps.featured}</Text>
            </View>
            {r.closesInDays != null && (
              <View style={styles.closing}>
                <Text style={styles.closingText}>{fmt(t.opps.closing, { days: r.closesInDays })}</Text>
              </View>
            )}
          </View>

          <View style={[card, { overflow: 'hidden' }]}>
            <ImageBackground source={r.imageUrl ? { uri: r.imageUrl } : undefined} style={styles.cover}>
              <LinearGradient
                colors={r.imageUrl ? ['rgba(13,33,55,0.1)', 'rgba(13,33,55,0.9)'] : ['#1B3350', colors.navy, '#5A2A0E']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.coverInner}
              >
                <View style={styles.row}>
                  {!!(rt(r.id)?.badge || r.badge) && (
                    <View style={styles.coverBadge}>
                      <Zap size={12} color="#FFFFFF" fill="#FFFFFF" />
                      <Text style={styles.coverBadgeText}>{rt(r.id)?.badge || r.badge}</Text>
                    </View>
                  )}
                </View>
                <View>
                  <Text style={styles.coverSub}>{(rt(r.id)?.subtitle ?? r.subtitle).toUpperCase()}</Text>
                  <Text style={styles.coverTitle}>{r.title}</Text>
                </View>
              </LinearGradient>
            </ImageBackground>

            <View style={{ padding: 16, gap: 14 }}>
              <Text style={styles.desc}>{rt(r.id)?.description ?? r.description}</Text>

              {(r.targetValuation || r.minInvestment) ? (
                <View style={styles.figures}>
                  {r.targetValuation && (
                    <View style={{ flex: 1 }}>
                      <Text style={styles.figLabel}>{t.opps.valuation}</Text>
                      <Text style={styles.figValue}>{r.targetValuation}</Text>
                    </View>
                  )}
                  {r.minInvestment && (
                    <View style={{ flex: 1 }}>
                      <Text style={styles.figLabel}>{t.opps.minInvestment}</Text>
                      <Text style={[styles.figValue, { color: colors.primaryText }]}>{r.minInvestment}</Text>
                    </View>
                  )}
                </View>
              ) : (
                <View style={styles.figures}>
                  <Text style={[styles.figLabel, { flex: 1 }]}>{t.opps.pendingFigures}</Text>
                </View>
              )}

              {r.fundedPercent != null && (
                <View>
                  <View style={styles.rowBetween}>
                    <Text style={styles.figLabel}>
                      {t.opps.remaining}
                      <Text style={{ color: colors.primaryText }}>%{100 - r.fundedPercent}</Text>
                    </Text>
                    <Text style={styles.figLabel}>{fmt(t.opps.funded, { p: r.fundedPercent })}</Text>
                  </View>
                  <View style={styles.track}>
                    <LinearGradient
                      colors={[colors.emeraldMid, colors.primary]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={[styles.fill, { width: `${r.fundedPercent}%` }]}
                    />
                  </View>
                </View>
              )}

              {!!r.perks?.length && (
                <View style={{ gap: 6 }}>
                  <Text style={styles.perksTitle}>{t.opps.perks}</Text>
                  {r.perks.map((p) => (
                    <View key={p} style={styles.row}>
                      <CircleCheck size={16} color={colors.emeraldMid} />
                      <Text style={[styles.desc, { flex: 1, fontSize: 13 }]}>{p}</Text>
                    </View>
                  ))}
                </View>
              )}

              <Pressable
                style={styles.cta}
                onPress={() => router.push({ pathname: '/opportunity/contact', params: { opportunityId: r.id } })}
              >
                <Text style={styles.ctaText}>{t.opps.cta}</Text>
                <Fwd size={18} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>
        </View>
      ))}

      {/* Tamamlanan */}
      {completed.length > 0 && (
        <View style={{ gap: 10 }}>
          <View style={styles.sectionHead}>
            <Text style={type.h2}>{t.opps.fundedProjects}</Text>
            <View style={styles.row}>
              <BadgeCheck size={16} color={colors.emeraldMid} />
              <Text style={styles.done}>{t.opps.done}</Text>
            </View>
          </View>
          {completed.map((r) => (
            <View key={r.id} style={styles.completedCard}>
              {!!(rt(r.id)?.highlight || r.highlight) && (
                <View style={styles.highlight}>
                  <Trophy size={16} color={colors.emerald} />
                  <Text style={styles.highlightText}>{rt(r.id)?.highlight || r.highlight}</Text>
                </View>
              )}
              <Text style={styles.roundDone}>{t.opps.roundDone}</Text>
              <Text style={type.h2}>{r.title}</Text>
              <Text style={[styles.desc, { marginTop: 4 }]}>{rt(r.id)?.description ?? r.description}</Text>
            </View>
          ))}
        </View>
      )}

      {PERKS.length > 0 && (
        <View style={{ gap: 10 }}>
          <Text style={type.h2}>{t.opps.upcoming}</Text>
          {PERKS.map((p) => (
            <View key={p.id} style={[card, styles.perkRow]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.perkBadge}>{p.badge}</Text>
                <Text style={styles.perkTitle}>{p.title}</Text>
                <Text style={styles.figLabel}>{p.text}</Text>
              </View>
              <Chev size={20} color={colors.navy} />
            </View>
          ))}
        </View>
      )}

      <View style={styles.legal}>
        <Scale size={20} color={colors.navySoft} />
        <View style={{ flex: 1 }}>
          <Text style={styles.legalTitle}>{t.opps.legalTitle}</Text>
          <Text style={styles.figLabel}>{t.opps.legalText}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 18, paddingBottom: 32 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },

  hero: { borderRadius: radius.xl, padding: 16, gap: 8, ...shadows.float },
  heroPill: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', backgroundColor: colors.primary, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  heroPillText: { fontFamily: fonts.bold, fontSize: 11, color: '#FFFFFF', letterSpacing: 0.4 },
  heroTitle: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 30, color: '#FFFFFF', letterSpacing: -0.4 },
  heroText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: '#CFE8DE' },
  heroStats: { flexDirection: 'row', gap: 8, marginTop: 6 },
  heroStat: { flex: 1, flexBasis: 0, minWidth: 0, flexDirection: 'column', alignItems: 'flex-start', gap: 8, backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: radius.lg, padding: 12 },
  heroStatIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  heroStatLabel: { fontFamily: fonts.medium, fontSize: 11, color: '#CFE8DE' },
  heroStatValue: { fontFamily: fonts.bold, fontSize: 14, color: '#FFFFFF' },

  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  orangeDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  closing: { backgroundColor: colors.primarySoft, borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 3 },
  closingText: { fontFamily: fonts.semibold, fontSize: 11, color: colors.primaryText },
  cover: { height: 160 },
  coverInner: { flex: 1, padding: 14, justifyContent: 'space-between' },
  coverBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.primary, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  coverBadgeText: { fontFamily: fonts.bold, fontSize: 11, color: '#FFFFFF' },
  coverSub: { fontFamily: fonts.bold, fontSize: 11, color: '#E2E8F0', letterSpacing: 0.6 },
  coverTitle: { fontFamily: fonts.bold, fontSize: 22, color: '#FFFFFF' },
  desc: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.textMuted },
  figures: { flexDirection: 'row', gap: 12, backgroundColor: colors.cardTint, borderRadius: radius.lg, padding: 12 },
  figLabel: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.textMuted },
  figValue: { fontFamily: fonts.bold, fontSize: 18, color: colors.text, marginTop: 2 },
  track: { height: 8, backgroundColor: colors.cardTint2, borderRadius: 4, marginTop: 6, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  perksTitle: { fontFamily: fonts.bold, fontSize: 12, color: colors.text, letterSpacing: 0.5 },
  cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.primary, borderRadius: radius.xl, height: 52, ...shadows.glow },
  ctaText: { fontFamily: fonts.bold, fontSize: 15, color: '#FFFFFF' },

  done: { fontFamily: fonts.semibold, fontSize: 12, color: colors.emeraldMid },
  completedCard: { backgroundColor: colors.cardTint, borderRadius: radius.xl, padding: 14 },
  highlight: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.infoSoft, borderRadius: radius.md, padding: 10, marginBottom: 12 },
  highlightText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.navy, flex: 1 },
  roundDone: { fontFamily: fonts.bold, fontSize: 11, color: colors.primaryText, letterSpacing: 0.5 },

  perkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  perkBadge: { fontFamily: fonts.bold, fontSize: 11, color: colors.primaryText },
  perkTitle: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },

  legal: { flexDirection: 'row', gap: 12, backgroundColor: colors.cardTint2, borderRadius: radius.xl, padding: 14 },
  legalTitle: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text, marginBottom: 2 },
});
