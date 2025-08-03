from flask import Flask, request, jsonify
from flask_cors import CORS
import json

app = Flask(__name__)
CORS(app)

@app.route('/api/image/analyze', methods=['POST'])
def analyze_image():
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image file provided'}), 400
            
        file = request.files['image']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Simple mock analysis for testing
        return jsonify({
            'success': True,
            'stitch_count': 8500,
            'confidence': 0.85,
            'colors': 3,
            'complexity': 1.8,
            'area_sq_inches': 2.5,
            'analysis': {
                'base_stitches': 5000,
                'color_multiplier': 1.4,
                'complexity_multiplier': 1.8,
                'size_multiplier': 1.2
            },
            'explanation': 'Estimated 8,500 stitches based on 3 colors, 1.8x complexity, and 2.5 sq in area.'
        })
        
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@app.route('/api/health')
def health():
    return {'status': 'healthy'}

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=3000, debug=True)
