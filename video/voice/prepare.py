"""Adds a `duration` output to the downloaded Kokoro model, so say.py knows when
each word is spoken. Run once: python prepare.py"""
import pathlib
import onnx
from onnx import TensorProto, helper

HERE = pathlib.Path(__file__).parent / 'models'
model = onnx.load(HERE / 'kokoro-v1.0.onnx')
# The predictor's frames per phoneme, just before the decoder uses them.
model.graph.node.append(helper.make_node('Cast', ['/encoder/Clip_output_0'], ['duration'], to=TensorProto.INT64))
model.graph.output.append(helper.make_tensor_value_info('duration', TensorProto.INT64, None))
onnx.save(model, HERE / 'kokoro-timed.onnx')
print('wrote', HERE / 'kokoro-timed.onnx')
