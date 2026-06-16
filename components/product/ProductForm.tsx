import React from 'react';
import { View, Text, ScrollView, Image, Pressable, StyleSheet, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { useAuth } from '@/hooks/useAuth';
import { Input } from '@/components/ui/Input';
import { GradientButton } from '@/components/ui/GradientButton';
import { CategoryPill } from '@/components/product/CategoryPill';
import { fetchCategories, uploadProductImage, type ProductInput } from '@/services/productService';
import { isValidPrice } from '@/utils/validators';
import { RADIUS } from '@/constants/colors';
import type { Category, Product } from '@/types';

interface Props {
  initial?: Product;
  onSubmit: (input: ProductInput) => Promise<void>;
}

export function ProductForm({ initial, onSubmit }: Props): React.JSX.Element {
  const { colors } = useTheme();
  const { t, lang } = useTranslation();
  const { user } = useAuth();

  const [title, setTitle] = React.useState(initial?.title ?? '');
  const [description, setDescription] = React.useState(initial?.description ?? '');
  const [price, setPrice] = React.useState(initial ? String(initial.price) : '');
  const [stock, setStock] = React.useState(initial ? String(initial.stock) : '0');
  const [categoryId, setCategoryId] = React.useState<string | null>(initial?.category_id ?? null);
  const [images, setImages] = React.useState<string[]>(initial?.images ?? []);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    fetchCategories().then(setCategories).catch(() => undefined);
  }, []);

  const pickImage = async (): Promise<void> => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setImages((prev) => [...prev, result.assets[0].uri]);
    }
  };

  const submit = async (): Promise<void> => {
    if (!user) return;
    if (!title.trim() || !isValidPrice(price)) {
      Alert.alert(t('common.error'), `${t('product.title')} / ${t('product.price')}`);
      return;
    }
    setLoading(true);
    try {
      // Upload des images locales (les URLs http restent telles quelles)
      const uploaded: string[] = [];
      for (const uri of images) {
        if (uri.startsWith('http')) uploaded.push(uri);
        else uploaded.push(await uploadProductImage(uri, user.id));
      }
      await onSubmit({
        seller_id: user.id,
        title: title.trim(),
        description: description.trim() || null,
        price: Number(price),
        stock: Number(stock) || 0,
        category_id: categoryId,
        images: uploaded,
      });
    } catch (e) {
      Alert.alert(t('common.error'), e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Input label={t('product.title')} value={title} onChangeText={setTitle} />
      <Input
        label={t('product.description')}
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={4}
        style={styles.multiline}
      />
      <Input label={`${t('product.price')} (FCFA)`} value={price} onChangeText={setPrice} keyboardType="numeric" />
      <Input label={t('product.stock')} value={stock} onChangeText={setStock} keyboardType="numeric" />

      <Text style={[styles.label, { color: colors.textSecondary }]}>{t('product.category')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pills}>
        {categories.map((cat) => (
          <CategoryPill
            key={cat.id}
            label={lang === 'fr' ? cat.name_fr : cat.name_en}
            icon={cat.icon}
            active={categoryId === cat.id}
            onPress={() => setCategoryId(categoryId === cat.id ? null : cat.id)}
          />
        ))}
      </ScrollView>

      <Text style={[styles.label, { color: colors.textSecondary }]}>{t('product.images')}</Text>
      <View style={styles.imagesRow}>
        {images.map((uri) => (
          <View key={uri} style={styles.imageWrap}>
            <Image source={{ uri }} style={styles.image} />
            <Pressable style={styles.removeImg} onPress={() => setImages((p) => p.filter((u) => u !== uri))}>
              <Ionicons name="close-circle" size={20} color={colors.error} />
            </Pressable>
          </View>
        ))}
        <Pressable style={[styles.addImage, { borderColor: colors.border }]} onPress={() => void pickImage()}>
          <Ionicons name="add" size={26} color={colors.textSecondary} />
        </Pressable>
      </View>

      <GradientButton title={t('common.save')} onPress={() => void submit()} loading={loading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 14 },
  multiline: { minHeight: 90, textAlignVertical: 'top' },
  label: { fontFamily: 'Inter-Medium', fontSize: 13 },
  pills: { flexGrow: 0 },
  imagesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  imageWrap: { position: 'relative' },
  image: { width: 72, height: 72, borderRadius: RADIUS.standard },
  removeImg: { position: 'absolute', top: -8, right: -8 },
  addImage: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.standard,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
