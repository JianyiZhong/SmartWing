/** 行程手册：出发前的拍摄/装备清单、活动照片与札记。 */
import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow } from '../theme';
import { useApp } from '../store/AppContext';
import { DetailHeader } from '../components/DetailHeader';
import { Icon } from '../components/Icon';
import { AppText, Divider, PrimaryButton } from '../components/ui';
import { images } from '../data/scenes';
import { displayName } from '../domain/workflow';
import type { Task, Trip, TripCheckItem } from '../types';

export function TripsScreen() {
  const { state, addTrip, saveTrip, showToast } = useApp();
  const insets = useSafeAreaInsets();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const trip = state.trips.find(item => item.id === selectedId);

  if (trip) {
    return (
      <TripDetail
        trip={trip}
        onBack={() => setSelectedId(null)}
        onSave={next => {
          saveTrip(next);
          showToast('行程已保存');
        }}
        photoCandidates={state.tasks.filter((task): task is Task => Boolean(task.image))}
      />
    );
  }

  return (
    <View style={styles.page}>
      <DetailHeader backLabel="记录" />
      <ScrollView
        contentContainerStyle={{ padding: 18, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}>
        <AppText variant="mono">TRAVEL JOURNAL</AppText>
        <Text style={styles.title}>行程手册</Text>

        {state.trips.length ? (
          <>
            <Pressable
              onPress={() => {
                const created = addTrip('outdoor');
                setSelectedId(created.id);
              }}
              style={({ pressed }) => [styles.hero, pressed && { opacity: 0.9 }]}>
              <Image source={images.outdoor} style={styles.heroImage} />
              <View style={styles.heroFade} />
              <View style={styles.heroCopy}>
                <Text style={styles.heroTitle}>准备下一次出发</Text>
                <View style={styles.heroBtn}>
                  <Text style={styles.heroBtnText}>建立新的行程</Text>
                  <Icon name="arrowRight" size={16} color={colors.white} />
                </View>
              </View>
            </Pressable>

            <Text style={styles.section}>我的行程</Text>
            {state.trips.map(item => (
              <Pressable
                key={item.id}
                onPress={() => setSelectedId(item.id)}
                style={({ pressed }) => [styles.tripRow, pressed && { opacity: 0.8 }]}>
                <Image source={images[item.style]} style={styles.tripThumb} />
                <View style={{ flex: 1 }}>
                  <AppText variant="caption">{item.date}</AppText>
                  <AppText variant="h3" style={{ marginTop: 2 }}>
                    {item.name}
                  </AppText>
                  <AppText variant="caption" style={{ marginTop: 2 }}>
                    {item.photos.length} 张照片 · {item.shootList.filter(row => row.done).length}/
                    {item.shootList.length} 项拍摄
                  </AppText>
                </View>
                <Icon name="chevronRight" size={17} color={colors.muted} />
              </Pressable>
            ))}
          </>
        ) : (
          <Pressable
            onPress={() => {
              const created = addTrip('outdoor');
              setSelectedId(created.id);
            }}
            style={({ pressed }) => [styles.hero, pressed && { opacity: 0.9 }]}>
            <Image source={images.outdoor} style={styles.heroImage} />
            <View style={styles.heroFade} />
            <View style={styles.heroCopy}>
              <Text style={styles.heroTitle}>准备下一次出发</Text>
              <View style={styles.heroBtn}>
                <Text style={styles.heroBtnText}>建立第一份行程</Text>
                <Icon name="arrowRight" size={16} color={colors.white} />
              </View>
            </View>
          </Pressable>
        )}

        <AppText variant="caption" style={{ marginTop: 20 }}>
          行程手册保存在本机。拍摄清单、装备与札记可随活动逐步补充。
        </AppText>
      </ScrollView>
    </View>
  );
}

function TripDetail({
  trip,
  onBack,
  onSave,
  photoCandidates,
}: {
  trip: Trip;
  onBack: () => void;
  onSave: (trip: Trip) => void;
  photoCandidates: Task[];
}) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState<Trip>(trip);

  const updateList = (key: 'shootList' | 'packList', id: string) => {
    setDraft(current => ({
      ...current,
      [key]: current[key].map((row: TripCheckItem) =>
        row.id === id ? { ...row, done: !row.done } : row,
      ),
    }));
  };

  const addPhoto = () => {
    const candidate = photoCandidates.find(
      task => !draft.photos.some(photo => photo.taskId === task.id),
    );
    if (!candidate) {
      return;
    }
    setDraft(current => ({
      ...current,
      photos: [
        ...current.photos,
        {
          id: `photo-${Date.now()}`,
          src: candidate.image || 'outdoor',
          caption: candidate.activityName || displayName(candidate),
          taskId: candidate.id,
          at: Date.now(),
        },
      ],
    }));
  };

  return (
    <View style={styles.page}>
      <View style={[styles.detailHeader, { paddingTop: insets.top + 6 }]}>
        <Pressable onPress={onBack} style={styles.backBtn}>
          <Icon name="chevronLeft" size={21} color={colors.ink} />
          <Text style={styles.backText}>行程手册</Text>
        </Pressable>
        <Pressable
          onPress={() => onSave(draft)}
          style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.8 }]}>
          <Text style={styles.saveText}>保存</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 18, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.tripHero}>
          <Image source={images[draft.style] || images.outdoor} style={styles.tripHeroImage} />
          <View style={styles.tripHeroFade} />
          <View style={styles.tripHeroCopy}>
            <Text style={styles.tripDate}>{draft.date}</Text>
            <TextInput
              value={draft.name}
              onChangeText={name => setDraft(current => ({ ...current, name }))}
              style={styles.tripName}
              placeholder="行程名称"
              placeholderTextColor="rgba(255,255,255,0.6)"
              maxLength={30}
            />
          </View>
        </View>

        <Section title="出发前 · 拍摄清单" icon="camera">
          {draft.shootList.map((row, index) => (
            <React.Fragment key={row.id}>
              {index ? <Divider /> : null}
              <CheckRow row={row} onPress={() => updateList('shootList', row.id)} />
            </React.Fragment>
          ))}
        </Section>

        <Section title="装备清单" icon="box">
          {draft.packList.map((row, index) => (
            <React.Fragment key={row.id}>
              {index ? <Divider /> : null}
              <CheckRow row={row} onPress={() => updateList('packList', row.id)} />
            </React.Fragment>
          ))}
        </Section>

        <Section title="活动照片" icon="images">
          <View style={styles.photos}>
            {draft.photos.map(photo => (
              <View key={photo.id} style={styles.photoWrap}>
                <Image source={images[photo.src]} style={styles.photo} />
                <View style={styles.photoOverlay}>
                  <Pressable
                    onPress={() =>
                      setDraft(current => ({
                        ...current,
                        photos: current.photos.map(item =>
                          item.id === photo.id
                            ? { ...item, highlight: !item.highlight }
                            : item,
                        ),
                      }))
                    }
                    style={styles.photoStar}>
                    <Icon
                      name="flag"
                      size={13}
                      color={photo.highlight ? colors.lime : colors.white}
                    />
                  </Pressable>
                </View>
              </View>
            ))}
            <Pressable onPress={addPhoto} style={styles.addPhoto}>
              <Icon name="plus" size={22} color={colors.muted} />
              <Text style={styles.addPhotoText}>加入活动照片</Text>
            </Pressable>
          </View>
        </Section>

        <Section title="札记" icon="pencil">
          <TextInput
            value={draft.notes}
            onChangeText={notes => setDraft(current => ({ ...current, notes }))}
            placeholder="记录路线、天气或想再回访的位置…"
            placeholderTextColor={colors.mutedLight}
            multiline
            style={styles.notesInput}
          />
        </Section>

        <PrimaryButton
          label="保存行程"
          icon="save"
          onPress={() => onSave(draft)}
          style={{ marginTop: 16 }}
        />
      </ScrollView>
    </View>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHead}>
        <Icon name={icon} size={18} color={colors.ink} />
        <Text style={styles.sectionTitleSmall}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

function CheckRow({ row, onPress }: { row: TripCheckItem; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.checkRow}>
      <View style={[styles.checkbox, row.done && styles.checked]}>
        {row.done ? <Icon name="check" size={13} color={colors.white} /> : null}
      </View>
      <Text style={[styles.checkLabel, row.done && styles.checkLabelDone]}>{row.text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  title: {
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: -2.2,
    color: colors.ink,
    marginTop: 6,
    marginBottom: 8,
  },
  hero: {
    height: 280,
    borderRadius: 26,
    overflow: 'hidden',
    marginTop: 10,
    justifyContent: 'flex-end',
  },
  heroImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  heroFade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(20,22,18,0.28)' },
  heroCopy: { position: 'absolute', left: 18, right: 18, bottom: 18 },
  heroTitle: {
    color: colors.white,
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.9,
  },
  heroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(20,20,17,0.72)',
    borderRadius: 99,
    paddingHorizontal: 13,
    paddingVertical: 9,
    marginTop: 12,
  },
  heroBtnText: { color: colors.white, fontSize: 12.5, fontWeight: '600' },
  section: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.6,
    marginTop: 22,
    marginBottom: 8,
  },
  tripRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.paper,
    borderRadius: radius.md,
    padding: 10,
    marginTop: 8,
  },
  tripThumb: { width: 58, height: 58, borderRadius: 12 },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  backText: { fontSize: 15, fontWeight: '700', color: colors.ink },
  saveBtn: {
    backgroundColor: colors.ink,
    borderRadius: 99,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  saveText: { color: colors.white, fontSize: 12.5, fontWeight: '700' },
  tripHero: { height: 260, borderRadius: 24, overflow: 'hidden' },
  tripHeroImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  tripHeroFade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(20,22,18,0.3)' },
  tripHeroCopy: { position: 'absolute', left: 16, right: 16, bottom: 16 },
  tripDate: { color: '#EDEDE5', fontSize: 11, fontWeight: '600' },
  tripName: {
    color: colors.white,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -1,
    marginTop: 3,
    padding: 0,
  },
  sectionCard: {
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    padding: 16,
    marginTop: 14,
    ...shadow.card,
  },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  sectionTitleSmall: { fontSize: 14.5, fontWeight: '700', color: colors.ink },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 12 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CFCFC7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: colors.ink, borderColor: colors.ink },
  checkLabel: { flex: 1, fontSize: 13.5, color: colors.ink },
  checkLabelDone: { color: colors.muted, textDecorationLine: 'line-through' },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  photoWrap: { width: 96, height: 96, borderRadius: 12, overflow: 'hidden' },
  photo: { width: '100%', height: '100%' },
  photoOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'flex-end', alignItems: 'flex-end' },
  photoStar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(20,20,17,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    margin: 5,
  },
  addPhoto: {
    width: 96,
    height: 96,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  addPhotoText: { fontSize: 9.5, color: colors.muted, textAlign: 'center' },
  notesInput: {
    minHeight: 100,
    backgroundColor: colors.canvasWarm,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: 12,
    fontSize: 13.5,
    color: colors.ink,
    textAlignVertical: 'top',
    marginTop: 6,
  },
});


