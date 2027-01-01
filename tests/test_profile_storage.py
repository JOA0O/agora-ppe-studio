"""Run with python -m unittest discover -s tests -p test_profile_storage.py."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app"))
import server


class ProfileStorageTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        paths = patch.multiple(server, USER_DIR=folder.name,
                               USER_PATH=str(self.root / "profile.json"),
                               LEGACY_STATE_PATH=str(self.root / "legacy.json"))
        paths.start()
        self.addCleanup(paths.stop)
        self.user = server.load_user()

    def test_incomplete_or_invalid_snapshot(self):
        for bad in ({}, None, dict(self.user, cards={}), dict(self.user, pdfProgress=[])):
            with self.assertRaises(ValueError):
                server.save_user(bad)
        self.assertEqual(server.load_user(), self.user)

    def test_replace_failure(self):
        with patch.object(server.os, "replace", side_effect=PermissionError):
            with self.assertRaises(PermissionError):
                server.save_user(dict(self.user, cards=["未写入"]))
        self.assertEqual(server.load_user(), self.user)
        self.assertFalse(list(self.root.glob("*.tmp")))

    def test_concurrent_snapshots(self):
        def write(index):
            server.save_user(dict(self.user, cards=[index], marginNotes=[str(index)]))
            data = server.load_user()
            self.assertEqual(data["marginNotes"], [str(data["cards"][0])])
        with ThreadPoolExecutor(8) as pool:
            list(pool.map(write, range(32)))
        self.assertFalse(list(self.root.glob("*.tmp")))

    def test_legacy_defaults_and_unicode(self):
        Path(server.USER_PATH).write_text('{"cards":["反例"]}', encoding="utf-8")
        server.save_user(server.load_user())
        self.assertEqual(server.load_user()["cards"], ["反例"])
