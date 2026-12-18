import unittest
from unittest.mock import patch

import numpy as np

from drum_truth import beat_kicks, beat_tempo


class BeatTempoTest(unittest.TestCase):
    def test_eight_beats_span_seven_intervals(self):
        self.assertAlmostEqual(120, beat_tempo([i / 2 for i in range(8)], 115, 140))

    def test_rejects_short_flat_and_out_of_range_grids(self):
        for beats in ([], [0] * 8, list(range(10)), [i / 2 for i in range(7)]):
            self.assertIsNone(beat_tempo(beats, 115, 140))

    @patch("drum_truth.grid_kicks")
    @patch("essentia.standard.RhythmExtractor2013")
    def test_double_tempo_is_reported_and_skips_grid_search(self, extractor, grid):
        extractor.return_value.return_value = (75, np.arange(8) * 0.8, None, None, None)
        clip = np.zeros(44100 * 6, dtype=np.float32)
        _, bpm, source = beat_kicks(clip, clip, clip, 135, 200)
        self.assertEqual((150, "essentia"), (bpm, source))
        grid.assert_not_called()
