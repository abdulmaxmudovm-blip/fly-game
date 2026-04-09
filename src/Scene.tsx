import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { PerspectiveCamera, Stars, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from './store';

// --- Types ---
interface Projectile {
  id: string;
  position: THREE.Vector3;
  direction: THREE.Vector3;
  owner: 'p1' | 'p2' | 'enemy';
}

const ShipModel = ({ color, isP2 = false }: { color: string, isP2?: boolean }) => {
  const flameRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (flameRef.current) {
      const s = 1 + Math.sin(state.clock.getElapsedTime() * 20) * 0.2;
      flameRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      {/* Rocket Body (Cylinder) */}
      <mesh castShadow>
        <cylinderGeometry args={[0.4, 0.4, 1.8, 16]} />
        <meshStandardMaterial color={color} />
      </mesh>
      
      {/* Nose Cone */}
      <mesh castShadow position={[0, 1.2, 0]}>
        <coneGeometry args={[0.4, 0.8, 16]} />
        <meshStandardMaterial color={isP2 ? "#ff4444" : "#ffffff"} />
      </mesh>
      
      {/* Fins (4 fins at the bottom) */}
      {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle, i) => (
        <group key={i} rotation={[0, angle, 0]}>
          <mesh position={[0.4, -0.6, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.1, 0.7, 0.5]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </group>
      ))}
      
      {/* Rocket Window */}
      <mesh position={[0, 0.4, 0.35]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial color="cyan" emissive="cyan" emissiveIntensity={1} />
      </mesh>

      {/* Engine Exhaust Flame */}
      <mesh ref={flameRef} position={[0, -1.2, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.3, 0.8, 8]} />
        <meshBasicMaterial color="#ff6600" transparent opacity={0.8} />
      </mesh>
      
      {/* Engine Glow */}
      <pointLight position={[0, -1.5, 0]} color="orange" intensity={5} distance={4} />
    </group>
  );
};

const Player = ({ id, color, controls, isBot = false, onFire }: { id: 1 | 2, color: string, controls: any, isBot?: boolean, onFire: (pos: THREE.Vector3, dir: THREE.Vector3) => void }) => {
  const meshRef = useRef<THREE.Group>(null);
  const { isGameOver, gameStarted } = useStore();
  const [lastFire, setLastFire] = useState(0);

  const speed = 20;

  useFrame((state, delta) => {
    if (!meshRef.current || !gameStarted || isGameOver) return;

    const move = new THREE.Vector3();
    
    if (isBot) {
      const time = state.clock.getElapsedTime();
      move.x = Math.sin(time * 0.8) * 0.6;
      move.y = Math.cos(time * 0.4) * 0.4;
      
      if (Date.now() - lastFire > 800) {
        fire();
      }
    } else {
      if (controls.up) move.y += 1;
      if (controls.down) move.y -= 1;
      if (controls.left) move.x -= 1;
      if (controls.right) move.x += 1;
      
      if (controls.fire && Date.now() - lastFire > 150) {
        fire();
      }
    }

    meshRef.current.position.x += move.x * delta * speed;
    meshRef.current.position.y += move.y * delta * speed;
    
    meshRef.current.position.x = THREE.MathUtils.clamp(meshRef.current.position.x, -25, 25);
    meshRef.current.position.y = THREE.MathUtils.clamp(meshRef.current.position.y, -15, 15);

    meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, -move.x * 0.5, 0.1);
    meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, move.y * 0.3, 0.1);
  });

  const fire = () => {
    if (!meshRef.current) return;
    const dir = new THREE.Vector3(0, 0, -1);
    onFire(meshRef.current.position.clone(), dir);
    setLastFire(Date.now());
  };

  return (
    <group ref={meshRef} position={[id === 1 ? -5 : 5, 0, 0]}>
      <ShipModel color={color} isP2={id === 2} />
    </group>
  );
};

const WarpLines = ({ count = 40 }: { count?: number }) => {
  const lines = useRef<THREE.Group>(null);
  const { level, gameStarted } = useStore();

  useFrame((state, delta) => {
    if (lines.current && gameStarted) {
      lines.current.children.forEach((line) => {
        line.position.z += delta * (50 + level * 10);
        if (line.position.z > 20) {
          line.position.z = -100;
        }
      });
    }
  });

  return (
    <group ref={lines}>
      {Array.from({ length: count }).map((_, i) => (
        <mesh key={i} position={[(Math.random() - 0.5) * 60, (Math.random() - 0.5) * 40, -Math.random() * 100]}>
          <boxGeometry args={[0.05, 0.05, 2]} />
          <meshBasicMaterial color="white" transparent opacity={0.3} />
        </mesh>
      ))}
    </group>
  );
};

const SpaceBackground = () => {
  return (
    <>
      <Stars radius={150} depth={50} count={7000} factor={4} saturation={0} fade speed={1.5} />
      
      {/* Distant Nebula/Glow */}
      <mesh position={[0, 0, -150]}>
        <sphereGeometry args={[200, 32, 32]} />
        <meshBasicMaterial color="#050515" side={THREE.BackSide} />
      </mesh>

      {/* Distant Planet 1 */}
      <group position={[-40, 20, -120]}>
        <mesh>
          <sphereGeometry args={[8, 32, 32]} />
          <meshStandardMaterial color="#2a1a3a" emissive="#1a0a2a" emissiveIntensity={0.2} />
        </mesh>
        <pointLight color="#4a2a6a" intensity={2} distance={50} />
      </group>

      {/* Distant Planet 2 */}
      <group position={[50, -15, -100]}>
        <mesh>
          <sphereGeometry args={[5, 32, 32]} />
          <meshStandardMaterial color="#1a3a2a" emissive="#0a2a1a" emissiveIntensity={0.2} />
        </mesh>
        <pointLight color="#2a6a4a" intensity={2} distance={40} />
      </group>

      <WarpLines />
    </>
  );
};

export const Scene = () => {
  const { gameStarted, gameMode, level, difficulty, addScore, nextLevel, damagePlayer, isGameOver, setGameOver } = useStore();
  const [controlsP1, setControlsP1] = useState({ up: false, down: false, left: false, right: false, fire: false });
  const [controlsP2, setControlsP2] = useState({ up: false, down: false, left: false, right: false, fire: false });
  
  const [enemies, setEnemies] = useState<{ id: number, pos: THREE.Vector3, health: number }[]>([]);
  const [bullets, setBullets] = useState<Projectile[]>([]);

  // Reset game state when starting
  useEffect(() => {
    if (gameStarted) {
      setBullets([]);
      const count = level * 3 + (difficulty === 'hard' ? 8 : difficulty === 'medium' ? 4 : 2);
      const newEnemies = Array.from({ length: count }).map((_, i) => ({
        id: i,
        pos: new THREE.Vector3((Math.random() - 0.5) * 40, (Math.random() - 0.5) * 20, -50 - Math.random() * 100),
        health: 10
      }));
      setEnemies(newEnemies);
    }
  }, [gameStarted, level, difficulty]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gameStarted) return;
      if (e.key === 'ArrowUp') setControlsP1(c => ({ ...c, up: true }));
      if (e.key === 'ArrowDown') setControlsP1(c => ({ ...c, down: true }));
      if (e.key === 'ArrowLeft') setControlsP1(c => ({ ...c, left: true }));
      if (e.key === 'ArrowRight') setControlsP1(c => ({ ...c, right: true }));
      if (e.key === ' ' || e.key === '0') setControlsP1(c => ({ ...c, fire: true }));

      if (e.key.toLowerCase() === 'w') setControlsP2(c => ({ ...c, up: true }));
      if (e.key.toLowerCase() === 's') setControlsP2(c => ({ ...c, down: true }));
      if (e.key.toLowerCase() === 'a') setControlsP2(c => ({ ...c, left: true }));
      if (e.key.toLowerCase() === 'd') setControlsP2(c => ({ ...c, right: true }));
      if (e.key.toLowerCase() === 'f') setControlsP2(c => ({ ...c, fire: true }));
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') setControlsP1(c => ({ ...c, up: false }));
      if (e.key === 'ArrowDown') setControlsP1(c => ({ ...c, down: false }));
      if (e.key === 'ArrowLeft') setControlsP1(c => ({ ...c, left: false }));
      if (e.key === 'ArrowRight') setControlsP1(c => ({ ...c, right: false }));
      if (e.key === ' ' || e.key === '0') setControlsP1(c => ({ ...c, fire: false }));

      if (e.key.toLowerCase() === 'w') setControlsP2(c => ({ ...c, up: false }));
      if (e.key.toLowerCase() === 's') setControlsP2(c => ({ ...c, down: false }));
      if (e.key.toLowerCase() === 'a') setControlsP2(c => ({ ...c, left: false }));
      if (e.key.toLowerCase() === 'd') setControlsP2(c => ({ ...c, right: false }));
      if (e.key.toLowerCase() === 'f') setControlsP2(c => ({ ...c, fire: false }));
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const handlePointerDown = () => {
      if (gameStarted) setControlsP1(c => ({ ...c, fire: true }));
    };
    const handlePointerUp = () => {
      if (gameStarted) setControlsP1(c => ({ ...c, fire: false }));
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [gameStarted]);

  useFrame((state, delta) => {
    if (!gameStarted || isGameOver) return;

    // Update Bullets
    setBullets(prev => {
      if (prev.length === 0) return prev;
      return prev.map(b => ({
        ...b,
        position: b.position.clone().add(b.direction.clone().multiplyScalar(delta * 80))
      })).filter(b => b.position.z > -150 && b.position.z < 50);
    });

    // Update Enemies & Collision
    setEnemies(prev => {
      const nextEnemies = prev.map(e => {
        const newPos = e.pos.clone();
        newPos.z += delta * (15 + level * 3);
        
        // Reset enemy if it passes player
        if (newPos.z > 25) {
          newPos.z = -120;
          newPos.x = (Math.random() - 0.5) * 40;
          newPos.y = (Math.random() - 0.5) * 20;
          damagePlayer(1, 10); 
        }

        // Check bullet collision
        let health = e.health;
        bullets.forEach(b => {
          if (b.position.distanceTo(newPos) < 2.5) {
            health -= 10;
            addScore(100);
          }
        });

        return { ...e, pos: newPos, health };
      }).filter(e => e.health > 0);

      if (nextEnemies.length === 0 && gameStarted && !isGameOver) {
        if (level < 7) {
          nextLevel();
        } else {
          setGameOver("Players (Victory!)");
        }
      }

      return nextEnemies;
    });
  });

  const onFire = (playerId: 1 | 2, pos: THREE.Vector3, dir: THREE.Vector3) => {
    setBullets(prev => [...prev, {
      id: Math.random().toString(),
      position: pos.clone(),
      direction: dir.clone(),
      owner: playerId === 1 ? 'p1' : 'p2'
    }]);
  };

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 20]} />
      <SpaceBackground />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      
      <Player id={1} color="#3b82f6" controls={controlsP1} onFire={(pos, dir) => onFire(1, pos, dir)} />
      
      {gameMode === 'multiplayer' ? (
        <Player id={2} color="#ec4899" controls={controlsP2} onFire={(pos, dir) => onFire(2, pos, dir)} />
      ) : (
        <Player id={2} color="#94a3b8" controls={{}} isBot={true} onFire={(pos, dir) => onFire(2, pos, dir)} />
      )}

      {enemies.map(e => (
        <group key={e.id} position={e.pos}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <octahedronGeometry args={[1]} />
            <meshStandardMaterial color="red" emissive="red" emissiveIntensity={0.5} />
          </mesh>
          <pointLight color="red" intensity={1} distance={5} />
        </group>
      ))}

      {bullets.map(b => (
        <mesh key={b.id} position={b.position}>
          <sphereGeometry args={[0.2, 8, 8]} />
          <meshBasicMaterial color={b.owner === 'p1' ? '#3b82f6' : '#ec4899'} />
        </mesh>
      ))}

      <Environment preset="night" />
    </>
  );
};
