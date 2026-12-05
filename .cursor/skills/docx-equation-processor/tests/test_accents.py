import sys
import unittest
from pathlib import Path

from lxml import etree


SCRIPTS = Path(__file__).resolve().parents[1] / "scripts"
sys.path.insert(0, str(SCRIPTS))

from latex_omml_converter import M_NS, find_known_omml_schema_issues, latex_to_omml

NS = {"m": M_NS}


def _omml(latex):
    xml = latex_to_omml(latex)
    return xml, etree.fromstring(xml)


class AccentTests(unittest.TestCase):
    def assert_acc(self, latex, chr_val, base_text):
        xml, root = _omml(latex)
        accs = root.findall(".//m:acc", NS)
        self.assertEqual(1, len(accs), xml)
        self.assertEqual(chr_val, accs[0].find("m:accPr/m:chr", NS).get(f"{{{M_NS}}}val"))
        self.assertEqual(base_text, "".join(accs[0].find("m:e", NS).itertext()))
        self.assertEqual([], find_known_omml_schema_issues(xml))

    def test_vec_is_accent_with_combining_arrow(self):
        self.assert_acc(r"\vec{AB}", "\u20d7", "AB")

    def test_vector_formula_keeps_arrow_and_radical(self):
        xml, root = _omml(r"\vec{AB} = \sqrt{x^2+y^2}")
        self.assertIsNotNone(root.find(".//m:acc", NS))
        self.assertIsNotNone(root.find(".//m:rad", NS))

    def test_common_accents(self):
        cases = {
            r"\hat{a}": "\u0302",
            r"\widehat{ab}": "\u0302",
            r"\bar{x}": "\u0305",
            r"\tilde{a}": "\u0303",
            r"\dot{x}": "\u0307",
            r"\ddot{x}": "\u0308",
            r"\check{x}": "\u030c",
            r"\breve{x}": "\u0306",
            r"\acute{x}": "\u0301",
            r"\grave{x}": "\u0300",
        }
        for latex, chr_val in cases.items():
            with self.subTest(latex=latex):
                xml, root = _omml(latex)
                self.assertEqual(
                    chr_val, root.find(".//m:acc/m:accPr/m:chr", NS).get(f"{{{M_NS}}}val"), xml
                )

    def test_overrightarrow_is_group_char(self):
        xml, root = _omml(r"\overrightarrow{AB}")
        group = root.find(".//m:groupChr", NS)
        self.assertIsNotNone(group, xml)
        self.assertEqual("\u2192", group.find("m:groupChrPr/m:chr", NS).get(f"{{{M_NS}}}val"))
        self.assertEqual("top", group.find("m:groupChrPr/m:pos", NS).get(f"{{{M_NS}}}val"))
        self.assertEqual("AB", "".join(group.find("m:e", NS).itertext()))

    def test_overline_is_bar(self):
        _, root = _omml(r"\overline{x}")
        self.assertIsNotNone(root.find(".//m:bar", NS))

    def test_overset_keeps_both_parts(self):
        _, root = _omml(r"\overset{a}{b}")
        lim = root.find(".//m:limUpp", NS)
        self.assertIsNotNone(lim)
        self.assertEqual("b", "".join(lim.find("m:e", NS).itertext()))
        self.assertEqual("a", "".join(lim.find("m:lim", NS).itertext()))


if __name__ == "__main__":
    unittest.main()
