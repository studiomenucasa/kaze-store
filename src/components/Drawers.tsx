import React from 'react';
import { CartDrawer } from './CartDrawer';
import { ProductModal } from './ProductModal';
import { TrackHelpModal } from './TrackHelpModal';
import type { Selection } from '../types';

interface DrawersProps {
  selection: Selection | null;
  detailOpen: boolean;
  helpOpen: boolean;
  onOpenProduct: (productId: string, variantId: string) => void;
  onCloseDetail: () => void;
  onCloseHelp: () => void;
}

/** Everything that slides in, in one file the page can load after the first paint. */
const Drawers: React.FC<DrawersProps> = ({
  selection,
  detailOpen,
  helpOpen,
  onOpenProduct,
  onCloseDetail,
  onCloseHelp,
}) => (
  <>
    <ProductModal selection={selection} open={detailOpen} onOpenProduct={onOpenProduct} onClose={onCloseDetail} />
    <CartDrawer />
    <TrackHelpModal open={helpOpen} onClose={onCloseHelp} />
  </>
);

export default Drawers;
