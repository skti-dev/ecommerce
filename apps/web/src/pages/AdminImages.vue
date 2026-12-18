<template>
  <n-flex>
    <div class="ui-admin-sec-header">
      <n-h2 id="images-config"> {{ dictionary.titleAllImages }} </n-h2>

      <n-flex style="font-size: 14px" align="center" v-if="!loadingImages">
        <Icon :size="25">
          <Database />
        </Icon>
        <span>{{ dictionary.titleDatabaseUsage }} {{ currentSizeInMb }}</span>
      </n-flex>
    </div>
    <Transition name="fade" mode="out-in">
      <n-flex
        v-if="loadingImages"
        vertical
        style="width: 100%; margin-top: 5px"
      >
        <n-skeleton height="300px" :sharp="false" />
      </n-flex>
      <AdminImagesTable v-else @remove="removeImageEvent" />
    </Transition>

    <GeneralConfirmationModal
      v-if="showDeleteImage"
      :title="`${dictionary.deleteModalTitle}: ${currentImage.title}`"
      :isImage="true"
      :source="currentImage.title"
      @update:show="
        () => {
          showDeleteImage = false;
          resetCurrentImage();
        }
      "
      @confirm="handleConfirmRemove"
    />
  </n-flex>
</template>

<script>
import { defineComponent, onMounted, ref } from 'vue';
import { NFlex, NH2, NSkeleton } from 'naive-ui';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { toast } from 'vue3-toastify';
import { useImageStore } from '@/stores/image';
import { Icon } from '@vicons/utils';
import { Database } from '@vicons/tabler';
import AdminImagesTable from '@/components/AdminImagesTable.vue';
import GeneralConfirmationModal from '@/components/GeneralConfirmationModal.vue';

export default defineComponent({
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminImages;

    const imageStore = useImageStore();
    const { setCurrentImage, removeImage, initImages } = imageStore;
    const { loadingImages, currentImage, currentSizeInMb } =
      storeToRefs(imageStore);

    // Os formulários enviam imagens sem passar por esta store.
    onMounted(initImages);

    const showDeleteImage = ref(false);

    const removeImageEvent = (image) => {
      setCurrentImage(image);
      showDeleteImage.value = true;
    };

    const resetCurrentImage = () => {
      setCurrentImage({});
    };

    const handleConfirmRemove = async () => {
      if (!currentImage.value.id) return;
      const { status, message } = await removeImage(currentImage.value.id);
      if (status)
        toast.success('Imagem excluída com sucesso', { closeOnClick: true });
      else if (message) toast.error(message, { closeOnClick: true });
      await initImages();
    };

    return {
      currentSizeInMb,
      handleConfirmRemove,
      resetCurrentImage,
      removeImageEvent,
      dictionary: currentDictionary,
      loadingImages,
      showDeleteImage,
      currentImage,
    };
  },
  components: {
    Database,
    Icon,
    NFlex,
    NH2,
    NSkeleton,
    AdminImagesTable,
    GeneralConfirmationModal,
  },
});
</script>
