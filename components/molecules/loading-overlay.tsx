import useGeneralStore from '@/lib/store/general.store';
import { ActivityIndicator, View, Modal, StyleSheet } from 'react-native';

export default function LoadingOverlay() {
  const { generalIsLoading } = useGeneralStore();
  return (
    <Modal transparent visible={generalIsLoading} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#ffffff" />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderContainer: {
    backgroundColor: '#333',
    padding: 20,
    borderRadius: 10,
  },
});
